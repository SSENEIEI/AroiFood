export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { query } from '@/lib/db';
import { generateFileName } from '@/lib/utils';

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

    // Validate file
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'รองรับเฉพาะไฟล์ภาพ' }, { status: 400 });
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'ขนาดไฟล์ต้องไม่เกิน 5MB' }, { status: 400 });
    }

    // Save file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const fileName = generateFileName(file.name);
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'slips');
    await mkdir(uploadDir, { recursive: true });
    const filePath = path.join(uploadDir, fileName);
    await writeFile(filePath, buffer);

    const slipUrl = `/uploads/slips/${fileName}`;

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
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการอัปโหลดสลิป' }, { status: 500 });
  }
}
