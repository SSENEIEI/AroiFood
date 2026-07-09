export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import stripe from '@/lib/stripe';
import { query, insert } from '@/lib/db';

/**
 * GET /api/stripe/verify?session_id=...
 * ใช้สำหรับตรวจสอบสถานะ session ทันทีที่ผู้ใช้กลับมาที่หน้า success
 * โดยไม่ต้องรอ webhook (เพื่อความรวดเร็ว)
 */
export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user.shopId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('session_id');

    if (!sessionId) {
      return NextResponse.json({ error: 'Missing session_id' }, { status: 400 });
    }

    // ดึงข้อมูล session จาก Stripe
    const stripeSession = await stripe.checkout.sessions.retrieve(sessionId);

    if (stripeSession.payment_status === 'paid' && stripeSession.status === 'complete') {
      const shopId = parseInt(stripeSession.metadata?.shopId);
      const days = parseInt(stripeSession.metadata?.days || '30');
      const amount = (stripeSession.amount_total || 0) / 100;
      const stripeSessionId = stripeSession.id;

      if (!shopId) {
        return NextResponse.json({ error: 'Invalid metadata' }, { status: 400 });
      }

      // ตรวจสอบความปลอดภัย: ให้ดึงได้เฉพาะ shopId ของตัวเอง (ยกเว้น admin)
      if (shopId !== session.user.shopId && session.user.role !== 'admin') {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }

      // ===== Idempotency Check =====
      const existing = await query(
        `SELECT id FROM transactions WHERE slip_url = ? LIMIT 1`,
        [`stripe:${stripeSessionId}`]
      );

      // ถ้าบันทึกไปแล้วโดย webhook หรือ verify ก่อนหน้านี้ ให้ return success เลย
      if (existing.length > 0) {
        return NextResponse.json({ success: true, message: 'Already processed' });
      }

      // ยังไม่บันทึก (Webhook ยังมาไม่ถึง) -> บันทึกเองทันที!
      await insert(
        `INSERT INTO transactions 
         (shop_id, amount, payment_method, slip_url, status, period_start, period_end, confirmed_at) 
         VALUES (?, ?, 'stripe', ?, 'confirmed', CURDATE(), DATE_ADD(CURDATE(), INTERVAL ? DAY), NOW())`,
        [
          shopId,
          amount,
          `stripe:${stripeSessionId}`,
          days,
        ]
      );

      await query(
        `UPDATE shops SET 
          subscription_expire_date = DATE_ADD(
            GREATEST(COALESCE(subscription_expire_date, CURDATE()), CURDATE()),
            INTERVAL ? DAY
          ),
          status = 'active'
         WHERE id = ?`,
        [days, shopId]
      );

      return NextResponse.json({ success: true, message: 'Verified and processed successfully' });
    }

    return NextResponse.json({ success: false, status: stripeSession.payment_status });
  } catch (error) {
    console.error('Stripe verify error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
