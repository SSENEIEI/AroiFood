export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, transaction } from '@/lib/db';
import { generateOrderNumber } from '@/lib/utils';
import { rateLimit } from '@/lib/rate-limit';
// Removed DOMPurify to prevent Vercel Serverless crashes
const escapeHtml = (unsafe) => {
  if (!unsafe) return '';
  return String(unsafe)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

/**
 * POST /api/orders — สร้างออเดอร์ใหม่ (ลูกค้า)
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { shopId, items, customerName, customerPhone, notes, tableNumber, orderType } = body;

    // Rate Limiting (จำกัด 10 ครั้งต่อ 1 นาที สำหรับการสั่งอาหาร ป้องกันการ spam)
    const { isRateLimited } = rateLimit(request, 10, 60 * 1000);
    if (isRateLimited) {
      return NextResponse.json({ error: 'คุณสั่งอาหารบ่อยเกินไป กรุณารอสักครู่' }, { status: 429 });
    }

    // Input Sanitization (XSS Protection) อย่างง่าย
    const safeCustomerName = escapeHtml(customerName?.trim());
    const safeCustomerPhone = customerPhone?.replace(/[^\d-]/g, '') || '';
    const safeNotes = escapeHtml(notes?.trim());

    if (!shopId || !items || items.length === 0) {
      return NextResponse.json(
        { error: 'กรุณาระบุร้านค้าและรายการอาหาร' },
        { status: 400 }
      );
    }

    // ตรวจสอบร้านว่ายังเปิดอยู่
    const shops = await query(
      'SELECT id, is_open, status, subscription_expire_date FROM shops WHERE id = ?',
      [shopId]
    );

    if (shops.length === 0) {
      return NextResponse.json({ error: 'ไม่พบร้านค้า' }, { status: 404 });
    }

    const shop = shops[0];
    if (!shop.is_open || shop.status !== 'active') {
      return NextResponse.json({ error: 'ร้านค้าปิดให้บริการอยู่' }, { status: 400 });
    }

    // คำนวณราคารวม
    let totalAmount = 0;
    const validatedItems = [];

    for (const item of items) {
      const menus = await query(
        'SELECT id, name, price, is_available FROM menus WHERE id = ? AND shop_id = ?',
        [item.menuId, shopId]
      );

      if (menus.length === 0) {
        return NextResponse.json({ error: `ไม่พบเมนู ID: ${item.menuId}` }, { status: 400 });
      }

      const menu = menus[0];
      if (!menu.is_available) {
        return NextResponse.json({ error: `"${menu.name}" หมดแล้ว` }, { status: 400 });
      }

      const quantity = Math.max(1, parseInt(item.quantity) || 1);
      totalAmount += menu.price * quantity;

      validatedItems.push({
        menuId: menu.id,
        menuName: menu.name,
        unitPrice: menu.price,
        quantity,
        specialInstructions: escapeHtml(item.specialInstructions?.trim() || ''),
      });
    }

    // Resolve table_id ถ้ามี tableNumber
    let tableId = null;
    let resolvedOrderType = orderType || 'takeaway';
    if (tableNumber) {
      const tableRows = await query(
        'SELECT id FROM shop_tables WHERE shop_id = ? AND table_number = ? AND is_active = true',
        [shopId, tableNumber]
      );
      if (tableRows.length > 0) {
        tableId = tableRows[0].id;
        resolvedOrderType = 'dine_in';
      }
    }

    // สร้าง order ใน transaction
    const result = await transaction(async (conn) => {
      // ดึง order count วันนี้เพื่อสร้าง order number
      const [countResult] = await conn.execute(
        'SELECT COUNT(*) as cnt FROM orders WHERE shop_id = ? AND order_date = CURDATE()',
        [shopId]
      );
      const orderNumber = generateOrderNumber(countResult[0].cnt + 1);

      // สร้าง order
      const [orderResult] = await conn.execute(
        `INSERT INTO orders (shop_id, order_number, table_id, order_type, customer_name, customer_phone, total_amount, status, notes, order_date) 
         VALUES (?, ?, ?, ?, ?, ?, ?, 'pending_payment', ?, CURDATE())`,
        [shopId, orderNumber, tableId, resolvedOrderType, safeCustomerName || null, safeCustomerPhone || null, totalAmount, safeNotes || null]
      );
      const orderId = orderResult.insertId;

      // สร้าง order items
      for (const item of validatedItems) {
        await conn.execute(
          `INSERT INTO order_items (order_id, menu_id, menu_name, quantity, unit_price, special_instructions) 
           VALUES (?, ?, ?, ?, ?, ?)`,
          [orderId, item.menuId, item.menuName, item.quantity, item.unitPrice, item.specialInstructions]
        );
      }

      return { orderId, orderNumber };
    });

    return NextResponse.json({
      success: true,
      data: {
        orderId: result.orderId,
        orderNumber: result.orderNumber,
        totalAmount,
      },
    }, { status: 201 });

  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการสร้างออเดอร์' }, { status: 500 });
  }
}

/**
 * GET /api/orders?shopId=xxx&status=xxx&date=xxx — ดูออเดอร์ร้าน (Merchant)
 */
export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const shopId = searchParams.get('shopId');
    const status = searchParams.get('status');
    const date = searchParams.get('date');

    if (!shopId) {
      return NextResponse.json({ error: 'ต้องระบุ shopId' }, { status: 400 });
    }

    if (session.user.role !== 'admin' && String(session.user.shopId) !== String(shopId)) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์ดูออเดอร์ร้านนี้' }, { status: 403 });
    }

    let sql = `
      SELECT o.*
      FROM orders o 
      WHERE o.shop_id = ?
    `;
    const values = [shopId];

    if (status && status !== 'all') {
      sql += ' AND o.status = ?';
      values.push(status);
    }

    if (date) {
      sql += ' AND o.order_date = ?';
      values.push(date);
    } else {
      sql += ' AND o.order_date = CURDATE()';
    }

    sql += ' ORDER BY o.created_at DESC';

    const orders = await query(sql, values);

    if (orders.length === 0) {
      return NextResponse.json({ data: [] });
    }

    const orderIds = orders.map(o => o.id);
    const orderItems = await query(
      `SELECT * FROM order_items WHERE order_id IN (${orderIds.map(() => '?').join(',')})`,
      orderIds
    );

    const parsed = orders.map(order => {
      const items = orderItems.filter(item => item.order_id === order.id).map(oi => ({
        id: oi.id,
        menuName: oi.menu_name,
        quantity: oi.quantity,
        unitPrice: oi.unit_price,
        specialInstructions: oi.special_instructions
      }));
      return { ...order, items };
    });

    return NextResponse.json({ data: parsed });
  } catch (error) {
    console.error('Get orders error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
