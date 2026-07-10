export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { query, insert, transaction } from '@/lib/db';
import { generateSlug } from '@/lib/utils';
import { initDatabase } from '@/lib/db-init';
import { rateLimit } from '@/lib/rate-limit';
// Removed DOMPurify to prevent Vercel Serverless crashes/timeouts (too large dependency)
const escapeHtml = (unsafe) => {
  if (!unsafe) return '';
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

/**
 * POST /api/shops — สมัครสมาชิก + สร้างร้านค้า
 */
export async function POST(request) {
  try {
    // Database should be initialized via CLI (npm run db:init) or localhost
    // We removed auto-init here to prevent Vercel Serverless Function timeouts (504 errors)

    const body = await request.json();
    const { name, email, password, phone, shopName, shopDescription, promptpayId, promptpayName } = body;

    // Rate Limiting (จำกัด 3 ครั้งต่อ 15 นาที สำหรับการสมัคร)
    const { isRateLimited } = rateLimit(request, 3, 15 * 60 * 1000);
    if (isRateLimited) {
      return NextResponse.json({ error: 'ส่งคำขอมากเกินไป กรุณาลองใหม่ในอีก 15 นาที' }, { status: 429 });
    }

    // Input Sanitization (ป้องกัน XSS) อย่างง่ายเพื่อไม่ให้ Vercel โหลดหนักเกินไป
    const safeName = escapeHtml(name?.trim());
    const safeShopName = escapeHtml(shopName?.trim());
    const safeDescription = escapeHtml(shopDescription?.trim());
    const safePromptpayName = escapeHtml(promptpayName?.trim());

    // Validation
    if (!name || !email || !password || !phone || !shopName || !promptpayId) {
      return NextResponse.json(
        { error: 'กรุณากรอกข้อมูลที่จำเป็นให้ครบ (รวมถึงเบอร์มือถือและเบอร์พร้อมเพย์)' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' },
        { status: 400 }
      );
    }

    // ตรวจสอบ email ซ้ำ
    const existingUser = await query('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUser.length > 0) {
      return NextResponse.json(
        { error: 'อีเมลนี้ถูกใช้งานแล้ว' },
        { status: 400 }
      );
    }

    // ตรวจสอบเบอร์พร้อมเพย์ซ้ำ (ป้องกันการสมัครซ้ำเพื่อรับสิทธิ์ทดลองใช้ฟรี)
    const existingPromptpay = await query('SELECT id FROM shops WHERE promptpay_id = ?', [promptpayId.replace(/[^\d-]/g, '')]);
    if (existingPromptpay.length > 0) {
      return NextResponse.json(
        { error: 'เบอร์พร้อมเพย์นี้ถูกใช้งานสมัครร้านค้าไปแล้ว ไม่สามารถรับสิทธิ์ทดลองใช้ซ้ำได้' },
        { status: 400 }
      );
    }

    // Hash password (ใช้ 10 rounds แทน 12 เพื่อให้รันบน Vercel ได้เร็วขึ้น ไม่โดน Timeout)
    const hashedPassword = await bcrypt.hash(password, 10);
    const slug = generateSlug(shopName);

    // สร้าง User + Shop ใน Transaction
    const result = await transaction(async (conn) => {
      // 1. สร้าง user ก่อน (ยังไม่มี shop_id)
      const [userResult] = await conn.execute(
        'INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)',
        [safeName, email, hashedPassword, phone, 'owner']
      );
      const userId = userResult.insertId;

      // 2. สร้าง shop
      const [shopResult] = await conn.execute(
        `INSERT INTO shops (owner_id, name, slug, description, promptpay_id, promptpay_name, subscription_expire_date) 
         VALUES (?, ?, ?, ?, ?, ?, DATE_ADD(CURDATE(), INTERVAL 7 DAY))`,
        [userId, safeShopName, slug, safeDescription || null, promptpayId || null, safePromptpayName || null]
      );
      const shopId = shopResult.insertId;

      // 3. อัปเดต user ให้ link กับ shop
      await conn.execute(
        'UPDATE users SET shop_id = ? WHERE id = ?',
        [shopId, userId]
      );

      // 4. สร้างหมวดหมู่เริ่มต้น
      await conn.execute(
        'INSERT INTO menu_categories (shop_id, name, sort_order) VALUES (?, ?, ?), (?, ?, ?), (?, ?, ?)',
        [shopId, 'อาหารจานเดียว', 1, shopId, 'เครื่องดื่ม', 2, shopId, 'ของหวาน', 3]
      );

      return { userId, shopId, slug };
    });

    return NextResponse.json({
      success: true,
      message: 'สมัครสมาชิกสำเร็จ! ฟรี 7 วันแรก',
      data: {
        shopId: result.shopId,
        slug: result.slug,
      },
    }, { status: 201 });

  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการสมัครสมาชิก' },
      { status: 500 }
    );
  }
}
