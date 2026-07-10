'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Store, XCircle } from 'lucide-react';
import Swal from 'sweetalert2';

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: ข้อมูลส่วนตัว, 2: ข้อมูลร้าน
  const [agreed, setAgreed] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    shopName: '',
    shopDescription: '',
    promptpayId: '',
    promptpayName: '',
  });

  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });

    if (name === 'email') {
      setOtp('');
      setIsOtpSent(false);
      setIsEmailVerified(false);
    }
  };

  const handleSendOtp = async () => {
    if (!form.email) {
      Swal.fire({ icon: 'error', title: 'พบข้อผิดพลาด', text: 'กรุณากรอกอีเมล' });
      return;
    }
    setOtpLoading(true);
    try {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setIsOtpSent(true);
      Swal.fire({ 
        icon: 'success', 
        title: 'ส่งรหัสแล้ว', 
        text: 'กรุณาตรวจสอบรหัส OTP ในอีเมลของคุณ' 
      });
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'พบข้อผิดพลาด', text: err.message });
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp || otp.length !== 6) {
      Swal.fire({ icon: 'error', title: 'พบข้อผิดพลาด', text: 'กรุณากรอกรหัส OTP 6 หลัก' });
      return;
    }
    setOtpLoading(true);
    try {
      const res = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email, otp })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setIsEmailVerified(true);
      Swal.fire({ icon: 'success', title: 'ยืนยันสำเร็จ', text: 'อีเมลของคุณได้รับการยืนยันแล้ว' });
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'พบข้อผิดพลาด', text: err.message });
    } finally {
      setOtpLoading(false);
    }
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password || !form.phone) {
      Swal.fire({ icon: 'error', title: 'พบข้อผิดพลาด', text: 'กรุณากรอกข้อมูลให้ครบ' });
      return;
    }
    if (!isEmailVerified) {
      Swal.fire({ icon: 'warning', title: 'แจ้งเตือน', text: 'กรุณายืนยันอีเมลด้วยรหัส OTP ก่อนดำเนินการต่อ' });
      return;
    }
    if (form.password.length < 6) {
      Swal.fire({ icon: 'error', title: 'พบข้อผิดพลาด', text: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' });
      return;
    }
    if (form.password !== form.confirmPassword) {
      Swal.fire({ icon: 'error', title: 'พบข้อผิดพลาด', text: 'รหัสผ่านไม่ตรงกัน' });
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.shopName || !form.promptpayId) {
      Swal.fire({ icon: 'error', title: 'พบข้อผิดพลาด', text: 'กรุณากรอกชื่อร้านค้าและเบอร์พร้อมเพย์' });
      return;
    }
    if (!agreed) {
      Swal.fire({ icon: 'warning', title: 'กรุณายอมรับข้อตกลง', text: 'กรุณาอ่านและยอมรับข้อตกลงการใช้งาน และนโยบายความเป็นส่วนตัวก่อนสมัครสมาชิก' });
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/shops', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'เกิดข้อผิดพลาด');
      }

      // สมัครสำเร็จ → ไปหน้า login
      await Swal.fire({
        icon: 'success',
        title: 'ลงทะเบียนสำเร็จ',
        text: 'คุณสามารถเข้าสู่ระบบเพื่อเปิดร้านได้ทันที',
        timer: 2000,
        showConfirmButton: false
      });
      router.push('/login?registered=1');
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'พบข้อผิดพลาด', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card animate-slideUp">
        <div className="auth-header">
          <Link href="/" className="navbar-brand" style={{ justifyContent: 'center', display: 'flex', alignItems: 'center' }}>
            <img src="/Logo.png" alt="AroiFood Logo" style={{ height: '80px', width: 'auto' }} />
          </Link>
          <h1>เปิดร้านกับ AroiFood</h1>
          <p>สมัครสมาชิกและเริ่มรับออเดอร์ได้ทันที</p>

          {/* Step indicator */}
          <div style={{
            display: 'flex',
            gap: '0.5rem',
            justifyContent: 'center',
            marginTop: '1rem',
          }}>
            <div style={{
              width: '3rem',
              height: '4px',
              borderRadius: '2px',
              background: 'var(--primary-500)',
            }} />
            <div style={{
              width: '3rem',
              height: '4px',
              borderRadius: '2px',
              background: step >= 2 ? 'var(--primary-500)' : 'var(--gray-200)',
              transition: 'background 0.3s',
            }} />
          </div>
        </div>

        <div className="auth-body">
          {step === 1 ? (
            <form onSubmit={handleNext}>
              <p style={{ fontWeight: 600, marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                ขั้นตอนที่ 1: ข้อมูลผู้ใช้
              </p>

              <div className="form-group">
                <label className="form-label">ชื่อ-นามสกุล *</label>
                <input
                  type="text"
                  name="name"
                  className="form-input"
                  placeholder="ชื่อ นามสกุล"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">อีเมล *</label>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'stretch' }}>
                  <input
                    type="email"
                    name="email"
                    className="form-input"
                    placeholder="email@example.com"
                    value={form.email}
                    onChange={handleChange}
                    disabled={isEmailVerified}
                    required
                    style={{ flex: 1, minWidth: 0 }}
                  />
                  {!isEmailVerified && (
                    <button 
                      type="button" 
                      className="btn btn-secondary" 
                      onClick={handleSendOtp}
                      disabled={otpLoading}
                      style={{ whiteSpace: 'nowrap', minWidth: '112px', paddingInline: '1rem' }}
                    >
                      {otpLoading ? 'กำลังส่ง...' : 'ขอรหัส OTP'}
                    </button>
                  )}
                </div>
                {isOtpSent && !isEmailVerified && (
                  <span className="form-hint">ระบบส่งรหัส OTP ไปที่อีเมลนี้เท่านั้น</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">เบอร์มือถือ *</label>
                <input
                  type="tel"
                  name="phone"
                  className="form-input"
                  placeholder="08X-XXX-XXXX"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </div>

              {!isEmailVerified && isOtpSent && (
                <div className="form-group animate-slideUp">
                  <label className="form-label">รหัส OTP 6 หลัก *</label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="XXXXXX"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      maxLength={6}
                    />
                    <button 
                      type="button" 
                      className="btn btn-primary" 
                      onClick={handleVerifyOtp}
                      disabled={otpLoading}
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      {otpLoading ? 'กำลังตรวจสอบ...' : 'ยืนยัน OTP'}
                    </button>
                  </div>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">รหัสผ่าน *</label>
                <input
                  type="password"
                  name="password"
                  className="form-input"
                  placeholder="อย่างน้อย 6 ตัวอักษร"
                  value={form.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                />
              </div>

              <div className="form-group">
                <label className="form-label">ยืนยันรหัสผ่าน *</label>
                <input
                  type="password"
                  name="confirmPassword"
                  className="form-input"
                  placeholder="กรอกรหัสผ่านอีกครั้ง"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary btn-lg btn-full">
                ถัดไป →
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmit}>
              <p style={{ fontWeight: 600, marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                ขั้นตอนที่ 2: ข้อมูลร้านค้า
              </p>

              <div className="form-group">
                <label className="form-label">ชื่อร้านค้า *</label>
                <input
                  type="text"
                  name="shopName"
                  className="form-input"
                  placeholder="เช่น ข้าวแกงป้าแก้ว"
                  value={form.shopName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">คำอธิบายร้าน</label>
                <textarea
                  name="shopDescription"
                  className="form-textarea"
                  placeholder="เช่น ข้าวแกงรสชาติเหมือนแม่ทำ เปิดมา 20 ปี"
                  value={form.shopDescription}
                  onChange={handleChange}
                  rows={3}
                />
              </div>

              <div className="form-group">
                <label className="form-label">เบอร์พร้อมเพย์ (รับเงินจากลูกค้า) *</label>
                <input
                  type="text"
                  name="promptpayId"
                  className="form-input"
                  placeholder="เบอร์โทร 10 หลัก หรือ เลขบัตร 13 หลัก"
                  value={form.promptpayId}
                  onChange={handleChange}
                  required
                />
                <span className="form-hint">จำเป็นต้องใช้เพื่อรับเงินจากลูกค้าและป้องกันการสมัครเพื่อรับสิทธิ์ทดลองซ้ำ</span>
              </div>

              <div className="form-group">
                <label className="form-label">ชื่อบัญชีพร้อมเพย์</label>
                <input
                  type="text"
                  name="promptpayName"
                  className="form-input"
                  placeholder="ชื่อที่แสดงบนบัญชี"
                  value={form.promptpayName}
                  onChange={handleChange}
                />
              </div>

              {/* Consent Checkbox */}
              <div style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', border: agreed ? '1px solid var(--primary-300)' : '1px solid var(--gray-200)' }}>
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={e => setAgreed(e.target.checked)}
                    style={{ marginTop: '0.2rem', flexShrink: 0, width: '16px', height: '16px', cursor: 'pointer' }}
                  />
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    ฉันได้อ่านและยอมรับ{' '}
                    <Link href="/terms" target="_blank" style={{ color: 'var(--primary-600)', fontWeight: 600, textDecoration: 'underline' }}>ข้อตกลงการใช้งาน</Link>
                    {' '}และ{' '}
                    <Link href="/privacy" target="_blank" style={{ color: 'var(--primary-600)', fontWeight: 600, textDecoration: 'underline' }}>นโยบายความเป็นส่วนตัว</Link>
                    {' '}รวมถึงยินยอมให้ AroiFood เก็บรวบรวมและใช้ข้อมูลส่วนบุคคลของฉัน
                    เพื่อการให้บริการและพัฒนาระบบตามที่ระบุไว้ในนโยบาย
                  </span>
                </label>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-lg"
                  onClick={() => setStep(1)}
                  style={{ flex: 1 }}
                >
                  ← ย้อนกลับ
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  disabled={loading}
                  style={{ flex: 2 }}
                >
                  {loading ? (
                    <><span className="spinner spinner-sm" /> กำลังสมัคร...</>
                  ) : (
                    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}><Store size={20} /> เปิดร้านเลย</span>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="auth-footer">
          มีบัญชีอยู่แล้ว? <Link href="/login" style={{ fontWeight: 600 }}>เข้าสู่ระบบ</Link>
        </div>
      </div>
    </div>
  );
}
