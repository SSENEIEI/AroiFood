export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, queryOne } from '@/lib/db';
import { getNextQueueNumber } from '@/lib/queue';

/**
 * GET /api/orders/[orderId] — ดูรายละเอียดออเดอร์
 */
export async function GET(request, { params }) {
  try {
    const { orderId } = await params;

    const order = await queryOne(
      `SELECT o.*, s.name as shop_name, s.slug as shop_slug, s.table_mode,
              st.table_number, st.table_name
       FROM orders o 
       LEFT JOIN shops s ON o.shop_id = s.id 
       LEFT JOIN shop_tables st ON o.table_id = st.id
       WHERE o.id = ?`,
      [orderId]
    );

    if (!order) {
      return NextResponse.json({ error: 'ไม่พบออเดอร์' }, { status: 404 });
    }

    const items = await query(
      'SELECT * FROM order_items WHERE order_id = ?',
      [orderId]
    );

    return NextResponse.json({
      data: { ...order, items },
    });
  } catch (error) {
    console.error('Get order error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

/**
 * PUT /api/orders/[orderId] — อัปเดตสถานะออเดอร์ (Merchant)
 * Status flow: pending_payment → pending_confirm → preparing → ready → completed
 */
export async function PUT(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const { orderId } = await params;
    const body = await request.json();
    const { status } = body;

    const validStatuses = ['pending_payment', 'pending_confirm', 'preparing', 'ready', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: 'สถานะไม่ถูกต้อง' }, { status: 400 });
    }

    // ดึง order ปัจจุบัน
    const order = await queryOne('SELECT * FROM orders WHERE id = ?', [orderId]);
    if (!order) {
      return NextResponse.json({ error: 'ไม่พบออเดอร์' }, { status: 404 });
    }

    // ตรวจสอบสิทธิ์ (เจ้าของร้าน)
    if (session.user.role !== 'admin' && String(session.user.shopId) !== String(order.shop_id)) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์จัดการออเดอร์นี้' }, { status: 403 });
    }

    let queueNumber = order.queue_number;

    // ถ้ากำลังเปลี่ยนเป็น 'preparing' (ยืนยันรับออเดอร์) → สร้างหมายเลขคิว
    if (status === 'preparing' && !order.queue_number) {
      queueNumber = await getNextQueueNumber(order.shop_id);
    }

    await query(
      'UPDATE orders SET status = ?, queue_number = ? WHERE id = ?',
      [status, queueNumber, orderId]
    );

    return NextResponse.json({
      success: true,
      data: {
        orderId: parseInt(orderId),
        status,
        queueNumber,
      },
    });
  } catch (error) {
    console.error('Update order error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
