export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, insert } from '@/lib/db';

/**
 * POST /api/subscription — ส่งสลิปชำระค่าเช่า
 */
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user.shopId) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const body = await request.json();
    const { slipUrl } = body;

    if (!slipUrl) {
      return NextResponse.json({ error: 'กรุณาแนบสลิปการชำระเงิน' }, { status: 400 });
    }

    const txId = await insert(
      `INSERT INTO transactions (shop_id, amount, payment_method, slip_url, status) 
       VALUES (?, ?, 'promptpay', ?, 'pending')`,
      [session.user.shopId, parseFloat(process.env.SUBSCRIPTION_PRICE || 69), slipUrl]
    );

    return NextResponse.json({
      success: true,
      message: 'ส่งสลิปสำเร็จ รอ Admin ตรวจสอบ',
      data: { transactionId: txId },
    });
  } catch (error) {
    console.error('Subscription error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

/**
 * GET /api/subscription — ดูสถานะ subscription และประวัติ
 */
export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user.shopId) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const shop = await query(
      'SELECT subscription_expire_date, status FROM shops WHERE id = ?',
      [session.user.shopId]
    );

    const transactions = await query(
      'SELECT * FROM transactions WHERE shop_id = ? ORDER BY created_at DESC LIMIT 20',
      [session.user.shopId]
    );

    return NextResponse.json({
      data: {
        subscription: shop[0],
        transactions,
        adminPromptpay: {
          id: process.env.ADMIN_PROMPTPAY_ID || '098-765-4321',
          name: process.env.ADMIN_PROMPTPAY_NAME || 'บจก. AroiFood',
        }
      },
    });
  } catch (error) {
    console.error('Get subscription error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
