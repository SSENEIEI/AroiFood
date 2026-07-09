export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import stripe from '@/lib/stripe';

/**
 * POST /api/stripe/checkout
 * สร้าง Stripe Checkout Session สำหรับต่ออายุการใช้งาน
 * Body: { plan: 'monthly' | 'yearly' }
 */
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user.shopId) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const body = await request.json();
    const { plan } = body;

    if (!plan || !['monthly', 'yearly'].includes(plan)) {
      return NextResponse.json({ error: 'กรุณาเลือกแพ็กเกจ' }, { status: 400 });
    }

    const baseUrl = process.env.NEXTAUTH_URL || 'https://aroi-food.vercel.app';

    // กำหนดราคาและระยะเวลาตามแพ็กเกจ
    const planConfig = {
      monthly: {
        amount: 6900,
        name: 'ต่ออายุการใช้งาน AroiFood รายเดือน',
        description: 'ใช้งานระบบจัดการร้านอาหารและ QR Code เมนู เป็นระยะเวลา 30 วัน',
        days: 30,
      },
      yearly: {
        amount: 69000,
        name: 'ต่ออายุการใช้งาน AroiFood รายปี',
        description: 'ใช้งานระบบจัดการร้านอาหารและ QR Code เมนู เป็นระยะเวลา 365 วัน (ประหยัด 138 บาท!)',
        days: 365,
      },
    };

    const config = planConfig[plan];

    const checkoutSession = await stripe.checkout.sessions.create({
      payment_method_types: ['promptpay', 'card'],
      line_items: [
        {
          price_data: {
            currency: 'thb',
            product_data: {
              name: config.name,
              description: config.description,
            },
            unit_amount: config.amount,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${baseUrl}/dashboard/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/dashboard/subscription?cancelled=true`,
      metadata: {
        shopId: String(session.user.shopId),
        plan: plan,
        days: String(config.days),
        userId: String(session.user.id),
      },
      customer_email: session.user.email || undefined,
    });

    return NextResponse.json({
      success: true,
      url: checkoutSession.url,
    });
  } catch (error) {
    console.error('Stripe checkout error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการสร้างหน้าชำระเงิน' }, { status: 500 });
  }
}
