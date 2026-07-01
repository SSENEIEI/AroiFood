export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { generatePromptPayQR } from '@/lib/promptpay';

/**
 * GET /api/qr/promptpay?id=xxx&amount=xxx — สร้าง PromptPay QR Code
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const amount = searchParams.get('amount');

    if (!id) {
      return NextResponse.json({ error: 'ต้องระบุ PromptPay ID' }, { status: 400 });
    }

    const qrDataUrl = await generatePromptPayQR(id, amount ? parseFloat(amount) : 0);

    return NextResponse.json({
      data: {
        qrDataUrl,
        promptpayId: id,
        amount: amount ? parseFloat(amount) : null,
      },
    });
  } catch (error) {
    console.error('Generate PromptPay QR error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการสร้าง QR Code' }, { status: 500 });
  }
}
