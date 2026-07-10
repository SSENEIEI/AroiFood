import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import crypto from 'crypto';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(request) {
  try {
    const { phone } = await request.json();

    if (!phone || phone.length < 9) {
      return NextResponse.json({ error: 'กรุณากรอกเบอร์มือถือที่ถูกต้อง' }, { status: 400 });
    }

    // Rate Limiting (จำกัด 5 ครั้งต่อ 15 นาที)
    const { isRateLimited } = rateLimit(request, 5, 15 * 60 * 1000);
    if (isRateLimited) {
      return NextResponse.json({ error: 'ขอรหัสบ่อยเกินไป กรุณาลองใหม่ในอีก 15 นาที' }, { status: 429 });
    }

    // สร้างรหัส OTP 6 หลัก
    const otpCode = crypto.randomInt(100000, 999999).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // หมดอายุใน 5 นาที

    // บันทึกลงฐานข้อมูล
    await query(
      'INSERT INTO otp_verifications (phone, otp_code, expires_at) VALUES (?, ?, ?)',
      [phone, otpCode, expiresAt]
    );

    // TODO: เรียกใช้ SMS Gateway จริงๆ ตรงนี้ (เช่น Twilio, ThaiBulkSMS)
    console.log(`[SMS MOCK] ส่ง OTP: ${otpCode} ไปยังเบอร์ ${phone}`);

    const isDevelopment = process.env.NODE_ENV !== 'production';

    return NextResponse.json({ 
      success: true, 
      message: 'ส่งรหัส OTP เรียบร้อยแล้ว',
      mockOtp: isDevelopment ? otpCode : undefined
    }, { status: 200 });
  } catch (error) {
    console.error('OTP Send error:', error);
    return NextResponse.json({ error: 'ไม่สามารถส่ง OTP ได้ กรุณาลองใหม่' }, { status: 500 });
  }
}
