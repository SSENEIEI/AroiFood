export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, queryOne } from '@/lib/db';

/**
 * GET /api/shops/[shopId] — ดูข้อมูลร้าน
 */
export async function GET(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const { shopId } = await params;

    if (session.user.role !== 'admin' && String(session.user.shopId) !== String(shopId)) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์ดูร้านนี้' }, { status: 403 });
    }
    
    const shop = await queryOne(
      `SELECT s.*, u.name as owner_name, u.email as owner_email 
       FROM shops s 
       LEFT JOIN users u ON s.owner_id = u.id 
       WHERE s.id = ?`,
      [shopId]
    );

    if (!shop) {
      return NextResponse.json({ error: 'ไม่พบร้านค้า' }, { status: 404 });
    }

    return NextResponse.json({ data: shop });
  } catch (error) {
    console.error('Get shop error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

/**
 * PUT /api/shops/[shopId] — แก้ไขข้อมูลร้าน
 */
export async function PUT(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const { shopId } = await params;

    // ตรวจสอบว่าเป็นเจ้าของร้าน
    if (session.user.role !== 'admin' && String(session.user.shopId) !== String(shopId)) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์แก้ไข' }, { status: 403 });
    }

    const body = await request.json();
    const { name, description, promptpayId, promptpayName, isOpen, logoUrl, coverUrl } = body;

    const updates = [];
    const values = [];

    if (name !== undefined) { updates.push('name = ?'); values.push(name); }
    if (description !== undefined) { updates.push('description = ?'); values.push(description); }
    if (promptpayId !== undefined) { updates.push('promptpay_id = ?'); values.push(promptpayId); }
    if (promptpayName !== undefined) { updates.push('promptpay_name = ?'); values.push(promptpayName); }
    if (isOpen !== undefined) { updates.push('is_open = ?'); values.push(isOpen); }
    if (logoUrl !== undefined) { updates.push('logo_url = ?'); values.push(logoUrl); }
    if (coverUrl !== undefined) { updates.push('cover_url = ?'); values.push(coverUrl); }

    if (updates.length === 0) {
      return NextResponse.json({ error: 'ไม่มีข้อมูลที่ต้องอัปเดต' }, { status: 400 });
    }

    values.push(shopId);
    await query(`UPDATE shops SET ${updates.join(', ')} WHERE id = ?`, values);

    return NextResponse.json({ success: true, message: 'อัปเดตข้อมูลร้านสำเร็จ' });
  } catch (error) {
    console.error('Update shop error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
