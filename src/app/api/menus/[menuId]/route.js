export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, queryOne } from '@/lib/db';

/**
 * PUT /api/menus/[menuId] — แก้ไขเมนู
 */
export async function PUT(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user.shopId) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const { menuId } = await params;
    const body = await request.json();

    // ตรวจว่าเมนูเป็นของร้านนี้
    const menu = await queryOne(
      'SELECT id FROM menus WHERE id = ? AND shop_id = ?',
      [menuId, session.user.shopId]
    );

    if (!menu) {
      return NextResponse.json({ error: 'ไม่พบเมนูนี้' }, { status: 404 });
    }

    const { name, description, price, categoryId, imageUrl, isAvailable, sortOrder, isRecommended } = body;
    const updates = [];
    const values = [];

    if (name !== undefined) { updates.push('name = ?'); values.push(name); }
    if (description !== undefined) { updates.push('description = ?'); values.push(description); }
    if (price !== undefined) { updates.push('price = ?'); values.push(parseFloat(price)); }
    if (categoryId !== undefined) { updates.push('category_id = ?'); values.push(categoryId); }
    if (imageUrl !== undefined) { updates.push('image_url = ?'); values.push(imageUrl); }
    if (isAvailable !== undefined) { updates.push('is_available = ?'); values.push(isAvailable); }
    if (sortOrder !== undefined) { updates.push('sort_order = ?'); values.push(sortOrder); }
    if (isRecommended !== undefined) { updates.push('is_recommended = ?'); values.push(isRecommended); }

    if (updates.length === 0) {
      return NextResponse.json({ error: 'ไม่มีข้อมูลที่ต้องอัปเดต' }, { status: 400 });
    }

    values.push(menuId);
    await query(`UPDATE menus SET ${updates.join(', ')} WHERE id = ?`, values);

    return NextResponse.json({ success: true, message: 'อัปเดตเมนูสำเร็จ' });
  } catch (error) {
    console.error('Update menu error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

/**
 * DELETE /api/menus/[menuId] — ลบเมนู
 */
export async function DELETE(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user.shopId) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const { menuId } = await params;

    const result = await query(
      'DELETE FROM menus WHERE id = ? AND shop_id = ?',
      [menuId, session.user.shopId]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: 'ไม่พบเมนูนี้' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'ลบเมนูสำเร็จ' });
  } catch (error) {
    console.error('Delete menu error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
