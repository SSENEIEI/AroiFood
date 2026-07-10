import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import crypto from 'crypto';
import { rateLimit } from '@/lib/rate-limit';
import { Resend } from 'resend';
import { ensureOtpEmailSchema, isLegacyOtpSchemaError } from '@/lib/otp-schema';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request) {
  try {
    const { email } = await request.json();
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail) {
      return NextResponse.json({ error: 'กรุณากรอกอีเมล' }, { status: 400 });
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
    try {
      await query(
        'INSERT INTO otp_verifications (email, otp_code, expires_at) VALUES (?, ?, ?)',
        [normalizedEmail, otpCode, expiresAt]
      );
    } catch (error) {
      if (!isLegacyOtpSchemaError(error)) throw error;

      await ensureOtpEmailSchema();
      await query(
        'INSERT INTO otp_verifications (email, otp_code, expires_at) VALUES (?, ?, ?)',
        [normalizedEmail, otpCode, expiresAt]
      );
    }

    const isDevelopment = process.env.NODE_ENV !== 'production';

    if (!process.env.RESEND_API_KEY && !isDevelopment) {
      throw new Error('RESEND_API_KEY is not configured');
    }

    if (process.env.RESEND_API_KEY) {
      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || 'AroiFood <noreply@aroifood.site>',
        to: normalizedEmail,
        subject: 'รหัส OTP สำหรับสมัครสมาชิก AroiFood',
        html: `
          <!DOCTYPE html>
          <html lang="th">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>รหัส OTP สำหรับสมัครสมาชิก AroiFood</title>
          </head>
          <body style="margin:0;padding:0;background:#f8fafc;font-family:'Segoe UI',Arial,sans-serif;">
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:40px 0;">
              <tr>
                <td align="center">
                  <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
                    <tr>
                      <td style="background:linear-gradient(135deg,#f97316,#ef4444);padding:32px 40px;text-align:center;">
                        <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:700;">AroiFood</h1>
                        <p style="margin:8px 0 0;color:rgba(255,255,255,0.85);font-size:14px;">ระบบจัดการร้านอาหาร</p>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:40px;text-align:center;">
                        <h2 style="margin:0 0 12px;color:#1e293b;font-size:22px;">ยืนยันอีเมลของคุณ</h2>
                        <p style="margin:0 0 24px;color:#64748b;font-size:15px;line-height:1.6;">
                          ใช้รหัส OTP ด้านล่างเพื่อสมัครสมาชิก AroiFood
                        </p>
                        <div style="display:inline-block;background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:18px 28px;margin-bottom:24px;">
                          <span style="color:#ea580c;font-size:32px;font-weight:700;letter-spacing:8px;">${otpCode}</span>
                        </div>
                        <p style="margin:0;color:#92400e;font-size:13px;">
                          รหัสนี้จะหมดอายุใน <strong>5 นาที</strong>
                        </p>
                      </td>
                    </tr>
                    <tr>
                      <td style="background:#f8fafc;padding:20px 40px;text-align:center;border-top:1px solid #e2e8f0;">
                        <p style="margin:0;color:#94a3b8;font-size:12px;">
                          หากคุณไม่ได้ขอรหัสนี้ สามารถละเว้นอีเมลฉบับนี้ได้
                        </p>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </body>
          </html>
        `,
      });
    } else {
      console.log(`[EMAIL OTP MOCK] ส่ง OTP: ${otpCode} ไปยังอีเมล ${normalizedEmail}`);
    }

    return NextResponse.json({ 
      success: true, 
      message: 'ส่งรหัส OTP เรียบร้อยแล้ว'
    }, { status: 200 });
  } catch (error) {
    console.error('OTP Send error:', error);
    return NextResponse.json({ error: 'ไม่สามารถส่ง OTP ได้ กรุณาลองใหม่' }, { status: 500 });
  }
}
