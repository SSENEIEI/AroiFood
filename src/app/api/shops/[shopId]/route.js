export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, queryOne } from '@/lib/db';
import { generateSlug } from '@/lib/utils';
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

function getSlugPrefix(text) {
  return text
    .toLowerCase()
    .replace(/[^\u0E00-\u0E7Fa-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

async function ensureSlugAliasTable() {
  await query(`
    CREATE TABLE IF NOT EXISTS shop_slug_aliases (
      slug VARCHAR(100) PRIMARY KEY,
      shop_id INT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_shop_id (shop_id),
      FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

async function generateUniqueShopSlug(name) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const slug = generateSlug(name);
    const existing = await queryOne('SELECT id FROM shops WHERE slug = ?', [slug]);
    if (!existing) return slug;
  }

  return `${getSlugPrefix(name)}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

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
    const { name, description, promptpayId, promptpayName, isOpen, logoUrl, coverUrl, tableMode } = body;

    const currentShop = await queryOne('SELECT id, name, slug FROM shops WHERE id = ?', [shopId]);
    if (!currentShop) {
      return NextResponse.json({ error: 'ไม่พบร้านค้า' }, { status: 404 });
    }

    const updates = [];
    const values = [];

    // Input Sanitization อย่างง่าย
    const safeName = escapeHtml(name?.trim());
    const safeDescription = escapeHtml(description?.trim());
    const safePromptpayName = escapeHtml(promptpayName?.trim());

    if (name !== undefined) { 
      updates.push('name = ?'); 
      values.push(safeName); 
    }
    if (description !== undefined) { 
      updates.push('description = ?'); 
      values.push(safeDescription); 
    }
    if (promptpayId !== undefined) { 
      updates.push('promptpay_id = ?'); 
      values.push(promptpayId.replace(/[^\d-]/g, '')); 
    }
    if (promptpayName !== undefined) { 
      updates.push('promptpay_name = ?'); 
      values.push(DOMPurify.sanitize(promptpayName.trim())); 
    }
    if (isOpen !== undefined) { updates.push('is_open = ?'); values.push(isOpen); }
    if (logoUrl !== undefined) { updates.push('logo_url = ?'); values.push(logoUrl); }
    if (coverUrl !== undefined) { updates.push('cover_url = ?'); values.push(coverUrl); }
    if (tableMode !== undefined && ['disabled', 'pickup', 'serve'].includes(tableMode)) {
      updates.push('table_mode = ?');
      values.push(tableMode);
    }

    const nextName = name !== undefined ? name : currentShop.name;
    const nextSlugPrefix = getSlugPrefix(nextName);
    const slugMatchesName = nextSlugPrefix && currentShop.slug.startsWith(`${nextSlugPrefix}-`);

    if (name !== undefined && nextSlugPrefix && !slugMatchesName) {
      await ensureSlugAliasTable();
      const nextSlug = await generateUniqueShopSlug(nextName);

      await query(
        `INSERT IGNORE INTO shop_slug_aliases (slug, shop_id)
         VALUES (?, ?)`,
        [currentShop.slug, shopId]
      );

      updates.push('slug = ?');
      values.push(nextSlug);
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: 'ไม่มีข้อมูลที่ต้องอัปเดต' }, { status: 400 });
    }

    values.push(shopId);
    await query(`UPDATE shops SET ${updates.join(', ')} WHERE id = ?`, values);

    const updatedShop = await queryOne(
      `SELECT s.*, u.name as owner_name, u.email as owner_email 
       FROM shops s 
       LEFT JOIN users u ON s.owner_id = u.id 
       WHERE s.id = ?`,
      [shopId]
    );

    return NextResponse.json({
      success: true,
      message: 'อัปเดตข้อมูลร้านสำเร็จ',
      data: updatedShop,
    });
  } catch (error) {
    console.error('Update shop error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
