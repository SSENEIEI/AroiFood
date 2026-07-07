'use client';

import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, CheckCircle } from 'lucide-react';
import Swal from 'sweetalert2';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-card animate-slideUp">
          <div className="auth-body" style={{ textAlign: 'center', padding: '2rem 0' }}>
            <p style={{ color: 'var(--error-600, #dc2626)', marginBottom: '1.5rem' }}>
              ❌ ลิงก์ไม่ถูกต้องหรือหมดอายุแล้ว
            </p>
            <Link href="/forgot-password" className="btn btn-primary">ขอลิงก์ใหม่</Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      Swal.fire({ icon: 'error', title: 'ผิดพลาด', text: 'รหัสผ่านทั้งสองช่องไม่ตรงกัน' });
      return;
    }

    if (password.length < 6) {
      Swal.fire({ icon: 'error', title: 'ผิดพลาด', text: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' });
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: data.error });
      } else {
        setDone(true);
      }
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: 'ไม่สามารถเชื่อมต่อได้ กรุณาลองใหม่' });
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
          <h1>ตั้งรหัสผ่านใหม่</h1>
          <p>กรอกรหัสผ่านใหม่ของคุณ</p>
        </div>

        <div className="auth-body">
          {done ? (
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              <CheckCircle size={56} color="var(--success-600, #16a34a)" style={{ marginBottom: '1rem' }} />
              <h3 style={{ margin: '0 0 0.5rem', color: 'var(--text-primary)' }}>เปลี่ยนรหัสผ่านสำเร็จ!</h3>
              <p style={{ color: 'var(--text-secondary)', margin: '0 0 1.5rem' }}>
                คุณสามารถเข้าสู่ระบบด้วยรหัสผ่านใหม่ได้เลย
              </p>
              <Link href="/login" className="btn btn-primary btn-full">
                ไปหน้าเข้าสู่ระบบ
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">รหัสผ่านใหม่</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="form-input"
                    placeholder="อย่างน้อย 6 ตัวอักษร"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoFocus
                    style={{ paddingRight: '2.75rem' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">ยืนยันรหัสผ่านใหม่</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="กรอกรหัสผ่านอีกครั้ง"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg btn-full"
                disabled={loading}
              >
                {loading ? (
                  <><span className="spinner spinner-sm" /> กำลังบันทึก...</>
                ) : (
                  'บันทึกรหัสผ่านใหม่'
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="loading-overlay"><div className="spinner" /></div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
