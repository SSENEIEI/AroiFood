'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Store, XCircle } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1); // 1: ข้อมูลส่วนตัว, 2: ข้อมูลร้าน

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    shopName: '',
    shopDescription: '',
    promptpayId: '',
    promptpayName: '',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      setError('กรุณากรอกข้อมูลให้ครบ');
      return;
    }
    if (form.password.length < 6) {
      setError('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('รหัสผ่านไม่ตรงกัน');
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.shopName) {
      setError('กรุณากรอกชื่อร้านค้า');
      return;
    }

    setLoading(true);
    setError('');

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
      router.push('/login?registered=1');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card animate-slideUp">
        <div className="auth-header">
          <Link href="/" className="navbar-brand" style={{ justifyContent: 'center', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Store size={24} /> <span>AroiFood</span>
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
          {error && (
            <div style={{
              padding: '0.75rem 1rem',
              background: 'var(--danger-50)',
              color: 'var(--danger-600)',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.875rem',
              marginBottom: '1rem',
            }}>
              <XCircle size={16} style={{ display: 'inline', marginBottom: '-3px', marginRight: '0.25rem' }} /> {error}
            </div>
          )}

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
                <input
                  type="email"
                  name="email"
                  className="form-input"
                  placeholder="email@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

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
                <label className="form-label">เบอร์พร้อมเพย์</label>
                <input
                  type="text"
                  name="promptpayId"
                  className="form-input"
                  placeholder="เบอร์โทร 10 หลัก หรือ เลขบัตร 13 หลัก"
                  value={form.promptpayId}
                  onChange={handleChange}
                />
                <span className="form-hint">สามารถเพิ่มภายหลังได้ในหน้าตั้งค่า</span>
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
