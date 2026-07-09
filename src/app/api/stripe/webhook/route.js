import { NextResponse } from 'next/server';
import stripe from '@/lib/stripe';
import { query, insert } from '@/lib/db';

/**
 * POST /api/stripe/webhook
 * รับสัญญาณจาก Stripe เมื่อมีการชำระเงินสำเร็จ
 * ต้องปิด body parser (ใช้ raw body สำหรับตรวจสอบ signature)
 */
export async function POST(request) {
  const body = await request.text();
  const sig = request.headers.get('stripe-signature');
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error('STRIPE_WEBHOOK_SECRET is not set');
    return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  // จัดการ event ที่เราสนใจ
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;

    // ดึงข้อมูลจาก metadata
    const shopId = parseInt(session.metadata?.shopId);
    const plan = session.metadata?.plan;
    const days = parseInt(session.metadata?.days || '30');
    const amount = (session.amount_total || 0) / 100; // แปลง satang → บาท
    const stripeSessionId = session.id;

    if (!shopId) {
      console.error('Missing shopId in metadata');
      return NextResponse.json({ error: 'Missing shopId' }, { status: 400 });
    }

    try {
      // ===== Idempotency Check =====
      // ตรวจสอบว่า session นี้เคยถูกบันทึกไปแล้วหรือยัง
      // ป้องกัน Stripe ส่ง webhook ซ้ำ (Stripe retry ได้ถึง 15 ครั้ง)
      const existing = await query(
        `SELECT id FROM transactions WHERE slip_url = ? LIMIT 1`,
        [`stripe:${stripeSessionId}`]
      );

      if (existing.length > 0) {
        console.log(`⚠️ Duplicate webhook ignored: session ${stripeSessionId} already processed (tx #${existing[0].id})`);
        return NextResponse.json({ received: true, duplicate: true });
      }

      // 1. บันทึก transaction ลง DB
      await insert(
        `INSERT INTO transactions 
         (shop_id, amount, payment_method, slip_url, status, period_start, period_end, confirmed_at) 
         VALUES (?, ?, 'stripe', ?, 'confirmed', CURDATE(), DATE_ADD(CURDATE(), INTERVAL ? DAY), NOW())`,
        [
          shopId,
          amount,
          `stripe:${stripeSessionId}`, // เก็บ session ID แทน slip_url
          days,
        ]
      );

      // 2. อัปเดต subscription_expire_date ของร้านค้า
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

      console.log(`✅ Subscription updated: shop ${shopId}, plan=${plan}, days=${days}, amount=${amount}`);
    } catch (dbError) {
      console.error('Database error in webhook:', dbError);
      return NextResponse.json({ error: 'Database error' }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
