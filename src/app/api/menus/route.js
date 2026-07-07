export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, insert } from '@/lib/db';

let slugAliasTableReady;

async function ensureSlugAliasTable() {
  if (!slugAliasTableReady) {
    slugAliasTableReady = query(`
      CREATE TABLE IF NOT EXISTS shop_slug_aliases (
        slug VARCHAR(100) PRIMARY KEY,
        shop_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_shop_id (shop_id),
        FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  }

  return slugAliasTableReady;
}

/**
 * GET /api/menus?shopSlug=xxx — ดูเมนูร้านค้า (Public)
 * GET /api/menus?shopId=xxx — ดูเมนูร้านค้า (Dashboard)
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const shopSlug = searchParams.get('shopSlug');
    const shopId = searchParams.get('shopId');

    let whereClause = '';
    let whereValues = [];

    if (shopSlug) {
      await ensureSlugAliasTable();
      whereClause = `WHERE s.slug = ? OR s.id = (
        SELECT shop_id FROM shop_slug_aliases WHERE slug = ? LIMIT 1
      )`;
      whereValues = [shopSlug, shopSlug];
    } else if (shopId) {
      const session = await getServerSession(authOptions);
      if (!session) {
        return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
      }
      if (session.user.role !== 'admin' && String(session.user.shopId) !== String(shopId)) {
        return NextResponse.json({ error: 'ไม่มีสิทธิ์ดูเมนูร้านนี้' }, { status: 403 });
      }

      whereClause = 'WHERE s.id = ?';
      whereValues = [shopId];
    } else {
      return NextResponse.json({ error: 'ต้องระบุ shopSlug หรือ shopId' }, { status: 400 });
    }

    // ดึงข้อมูลร้าน
    const shops = await query(
      `SELECT s.id, s.name, s.slug, s.description, s.logo_url, s.cover_url, 
              s.promptpay_id, s.promptpay_name, s.is_open, s.status, s.subscription_expire_date
       FROM shops s ${whereClause}`,
      whereValues
    );

    if (shops.length === 0) {
      return NextResponse.json({ error: 'ไม่พบร้านค้า' }, { status: 404 });
    }

    const shop = shops[0];

    // ดึงหมวดหมู่
    const categories = await query(
      'SELECT * FROM menu_categories WHERE shop_id = ? ORDER BY sort_order ASC',
      [shop.id]
    );

    // ดึงเมนู
    const onlyAvailable = shopSlug ? 'AND m.is_available = true' : '';
    const menus = await query(
      `SELECT m.*, mc.name as category_name 
       FROM menus m 
       LEFT JOIN menu_categories mc ON m.category_id = mc.id 
       WHERE m.shop_id = ? ${onlyAvailable}
       ORDER BY m.is_recommended DESC, m.sort_order ASC, m.created_at DESC`,
      [shop.id]
    );

    return NextResponse.json({
      data: {
        shop,
        categories,
        menus,
      },
    });
  } catch (error) {
    console.error('Get menus error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

/**
 * POST /api/menus — เพิ่มเมนูใหม่ (Merchant)
 */
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user.shopId) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const body = await request.json();
    const { name, description, price, categoryId, imageUrl, isAvailable, isRecommended } = body;

    if (!name || price === undefined) {
      return NextResponse.json({ error: 'กรุณากรอกชื่อเมนูและราคา' }, { status: 400 });
    }

    const menuId = await insert(
      `INSERT INTO menus (shop_id, category_id, name, description, price, image_url, is_available, is_recommended) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        session.user.shopId,
        categoryId || null,
        name,
        description || null,
        parseFloat(price),
        imageUrl || null,
        isAvailable !== false,
        isRecommended === true,
      ]
    );

    return NextResponse.json({
      success: true,
      message: 'เพิ่มเมนูสำเร็จ',
      data: { id: menuId },
    }, { status: 201 });
  } catch (error) {
    console.error('Create menu error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
