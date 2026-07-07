export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { UploadError, uploadImageToBlob } from '@/lib/blob-upload';

/**
 * POST /api/orders/[orderId]/slip — อัปโหลดสลิปและเปลี่ยนสถานะเป็น pending_confirm
 */
export async function POST(request, { params }) {
  try {
    const { orderId } = await params;

    // ตรวจสอบ order
    const orders = await query('SELECT * FROM orders WHERE id = ?', [orderId]);
    if (orders.length === 0) {
      return NextResponse.json({ error: 'ไม่พบออเดอร์' }, { status: 404 });
    }

    const order = orders[0];
    if (order.status !== 'pending_payment') {
      return NextResponse.json({ error: 'ออเดอร์นี้ไม่อยู่ในสถานะรอชำระเงิน' }, { status: 400 });
    }

    const formData = await request.formData();
    const file = formData.get('slip');

    if (!file) {
      return NextResponse.json({ error: 'กรุณาแนบสลิปการโอนเงิน' }, { status: 400 });
    }

    const { url: slipUrl } = await uploadImageToBlob(file, 'slips');

    // อัปเดต order: แนบสลิป + เปลี่ยนสถานะเป็น pending_confirm
    await query(
      'UPDATE orders SET slip_url = ?, status = ? WHERE id = ?',
      [slipUrl, 'pending_confirm', orderId]
    );

    return NextResponse.json({
      success: true,
      message: 'อัปโหลดสลิปสำเร็จ รอร้านค้ายืนยัน',
      data: { slipUrl },
    });
  } catch (error) {
    console.error('Upload slip error:', error);

    if (error instanceof UploadError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการอัปโหลดสลิป' }, { status: 500 });
  }
}
