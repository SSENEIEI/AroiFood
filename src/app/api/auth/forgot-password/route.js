import { Resend } from 'resend';
import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import crypto from 'crypto';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'กรุณากรอกอีเมล' }, { status: 400 });
    }

    // ตรวจสอบว่ามี user นี้ในระบบ
    const users = await query('SELECT id, name, email FROM users WHERE email = ? AND is_active = true', [email]);
    const user = users[0];

    // ส่ง response เดิมไม่ว่าจะเจอ user หรือเปล่า (ป้องกัน user enumeration)
    if (!user) {
      return NextResponse.json({ success: true });
    }

    // สร้าง token แบบ secure random
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 60 * 60 * 1000); // หมดอายุใน 1 ชั่วโมง

    // บันทึก token ลง DB
    await query(
      'UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?',
      [token, expires, user.id]
    );

    const resetUrl = `${process.env.NEXTAUTH_URL}/reset-password?token=${token}`;

    // ส่งอีเมลผ่าน Resend
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || 'AroiFood <noreply@aroifood.site>',
      to: user.email,
      subject: 'รีเซ็ตรหัสผ่าน AroiFood',
      html: `
        <!DOCTYPE html>
        <html lang="th">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>รีเซ็ตรหัสผ่าน AroiFood</title>
        </head>
        <body style="margin:0;padding:0;background:#f8fafc;font-family:'Segoe UI',Arial,sans-serif;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:40px 0;">
            <tr>
              <td align="center">
                <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
                  <!-- Header -->
                  <tr>
                    <td style="background:linear-gradient(135deg,#f97316,#ef4444);padding:32px 40px;text-align:center;">
                      <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:700;letter-spacing:-0.5px;">🍜 AroiFood</h1>
                      <p style="margin:8px 0 0;color:rgba(255,255,255,0.85);font-size:14px;">ระบบจัดการร้านอาหาร</p>
                    </td>
                  </tr>
                  <!-- Body -->
                  <tr>
                    <td style="padding:40px;">
                      <h2 style="margin:0 0 12px;color:#1e293b;font-size:22px;">สวัสดี, ${user.name} 👋</h2>
                      <p style="margin:0 0 24px;color:#64748b;font-size:15px;line-height:1.6;">
                        เราได้รับคำขอรีเซ็ตรหัสผ่านสำหรับบัญชีของคุณ กรุณากดปุ่มด้านล่างเพื่อตั้งรหัสผ่านใหม่
                      </p>
                      
                      <table width="100%" cellpadding="0" cellspacing="0">
                        <tr>
                          <td align="center" style="padding:8px 0 32px;">
                            <a href="${resetUrl}" 
                               style="display:inline-block;background:linear-gradient(135deg,#f97316,#ef4444);color:#ffffff;text-decoration:none;padding:14px 40px;border-radius:50px;font-size:16px;font-weight:600;letter-spacing:0.3px;">
                              🔑 รีเซ็ตรหัสผ่าน
                            </a>
                          </td>
                        </tr>
                      </table>

                      <div style="background:#fef3c7;border:1px solid #fde68a;border-radius:8px;padding:16px;margin-bottom:24px;">
                        <p style="margin:0;color:#92400e;font-size:13px;">
                          ลิงก์นี้จะหมดอายุใน <strong>1 ชั่วโมง</strong><br>
                          หากคุณไม่ได้ขอรีเซ็ตรหัสผ่าน ไม่ต้องทำอะไร อีเมลนี้จะหมดอายุเอง
                        </p>
                      </div>

                      <p style="margin:0;color:#94a3b8;font-size:12px;word-break:break-all;">
                        หากปุ่มด้านบนไม่ทำงาน ให้คัดลอกลิงก์นี้ไปวางในเบราว์เซอร์:<br>
                        <span style="color:#f97316;">${resetUrl}</span>
                      </p>
                    </td>
                  </tr>
                  <!-- Footer -->
                  <tr>
                    <td style="background:#f8fafc;padding:20px 40px;text-align:center;border-top:1px solid #e2e8f0;">
                      <p style="margin:0;color:#94a3b8;font-size:12px;">
                        © ${new Date().getFullYear()} AroiFood · อีเมลนี้ส่งอัตโนมัติ กรุณาอย่าตอบกลับ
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

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด กรุณาลองใหม่' }, { status: 500 });
  }
}
