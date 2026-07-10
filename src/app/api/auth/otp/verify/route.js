import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { ensureOtpEmailSchema, isLegacyOtpSchemaError } from '@/lib/otp-schema';

export async function POST(request) {
  try {
    const { email, otp } = await request.json();
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail || !otp) {
      return NextResponse.json({ error: 'ข้อมูลไม่ครบถ้วน' }, { status: 400 });
    }

    // ค้นหา OTP ที่ตรงกันและยังไม่หมดอายุ
    let verifications;
    try {
      verifications = await query(
        `SELECT * FROM otp_verifications 
         WHERE email = ? AND otp_code = ? AND expires_at > NOW() AND is_verified = false
         ORDER BY created_at DESC LIMIT 1`,
        [normalizedEmail, otp]
      );
    } catch (error) {
      if (!isLegacyOtpSchemaError(error)) throw error;

      await ensureOtpEmailSchema();
      verifications = await query(
        `SELECT * FROM otp_verifications 
         WHERE email = ? AND otp_code = ? AND expires_at > NOW() AND is_verified = false
         ORDER BY created_at DESC LIMIT 1`,
        [normalizedEmail, otp]
      );
    }

    if (verifications.length === 0) {
      return NextResponse.json({ error: 'รหัส OTP ไม่ถูกต้อง หรือหมดอายุแล้ว' }, { status: 400 });
    }

    const verification = verifications[0];

    // อัปเดตสถานะว่ายืนยันแล้ว
    await query(
      'UPDATE otp_verifications SET is_verified = true WHERE id = ?',
      [verification.id]
    );

    return NextResponse.json({ 
      success: true, 
      message: 'ยืนยันอีเมลสำเร็จ'
    }, { status: 200 });
  } catch (error) {
    console.error('OTP Verify error:', error);
    return NextResponse.json({ error: 'ไม่สามารถตรวจสอบรหัสได้ กรุณาลองใหม่' }, { status: 500 });
  }
}
