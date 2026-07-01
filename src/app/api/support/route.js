import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import pool from '@/lib/db';

export async function GET(request) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const shopIdParam = searchParams.get('shopId');
  
  let shopId = null;

  if (token.role === 'admin') {
    if (!shopIdParam) {
      const connection = await pool.getConnection();
      try {
        const [shops] = await connection.execute(`
          SELECT s.id, s.name, 
                 COUNT(IF(m.is_read = 0 AND m.sender = 'shop', 1, NULL)) as unread_count, 
                 MAX(m.created_at) as last_message_time
          FROM shops s
          JOIN support_messages m ON s.id = m.shop_id
          GROUP BY s.id, s.name
          ORDER BY last_message_time DESC
        `);
        return NextResponse.json({ data: shops });
      } catch (err) {
        console.error(err);
        return NextResponse.json({ error: 'Database error' }, { status: 500 });
      } finally {
        connection.release();
      }
    }
    shopId = parseInt(shopIdParam);
  } else {
    shopId = token.shopId;
  }

  if (!shopId) {
    return NextResponse.json({ error: 'Shop ID required' }, { status: 400 });
  }

  const connection = await pool.getConnection();
  try {
    const senderToMarkRead = token.role === 'admin' ? 'shop' : 'admin';
    await connection.execute(
      'UPDATE support_messages SET is_read = true WHERE shop_id = ? AND sender = ? AND is_read = false',
      [shopId, senderToMarkRead]
    );

    const [messages] = await connection.execute(
      'SELECT id, sender, message, created_at FROM support_messages WHERE shop_id = ? ORDER BY created_at ASC',
      [shopId]
    );
    return NextResponse.json({ data: messages });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  } finally {
    connection.release();
  }
}

export async function POST(request) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { message, shopId: reqShopId } = await request.json();
    if (!message || message.trim() === '') {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    let shopId = null;
    let sender = null;

    if (token.role === 'admin') {
      if (!reqShopId) return NextResponse.json({ error: 'shopId is required for admin' }, { status: 400 });
      shopId = parseInt(reqShopId);
      sender = 'admin';
    } else {
      shopId = token.shopId;
      sender = 'shop';
    }

    const connection = await pool.getConnection();
    try {
      const [result] = await connection.execute(
        'INSERT INTO support_messages (shop_id, sender, message) VALUES (?, ?, ?)',
        [shopId, sender, message.trim()]
      );

      return NextResponse.json({ success: true, messageId: result.insertId });
    } finally {
      connection.release();
    }
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
