'use client';

import { useState, Suspense } from 'react';
import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle } from 'lucide-react';
import Swal from 'sweetalert2';

function LoginForm() {
  const searchParams = useSearchParams();
  const registered = searchParams.get('registered');
  const callbackUrl = searchParams.get('callbackUrl');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const getSafeCallbackUrl = (value) => {
    if (typeof window === 'undefined' || !value) return '/dashboard';

    try {
      const url = new URL(value, window.location.origin);
      if (url.origin !== window.location.origin) return '/dashboard';
      return `${url.pathname}${url.search}${url.hash}` || '/dashboard';
    } catch {
      return '/dashboard';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await signIn('credentials', {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
        callbackUrl: getSafeCallbackUrl(callbackUrl),
      });

      if (res?.error) {
        Swal.fire({
          icon: 'error',
          title: 'พบข้อผิดพลาด',
          text: res.error,
        });
      } else {
        await Swal.fire({
          icon: 'success',
          title: 'เข้าสู่ระบบสำเร็จ',
          text: 'กำลังพาท่านเข้าสู่ระบบ...',
          timer: 1500,
          showConfirmButton: false
        });

        window.location.assign(getSafeCallbackUrl(res?.url || callbackUrl));
      }
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'พบข้อผิดพลาด',
        text: 'เกิดข้อผิดพลาด กรุณาลองใหม่',
      });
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
          <h1>เข้าสู่ระบบ</h1>
          <p>จัดการร้านค้าของคุณ</p>
        </div>

        <div className="auth-body">
          {registered && (
            <div style={{
              padding: '0.75rem 1rem',
              background: 'var(--success-50)',
              color: 'var(--success-700)',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.875rem',
              marginBottom: '1rem',
            }}>
              <CheckCircle size={16} style={{ display: 'inline', marginBottom: '-3px', marginRight: '0.25rem' }} /> สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">อีเมล</label>
              <input
                type="email"
                className="form-input"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                รหัสผ่าน
                <Link href="/forgot-password" style={{ fontSize: '0.8rem', fontWeight: 400, color: 'var(--primary-600)' }}>
                  ลืมรหัสผ่าน?
                </Link>
              </label>
              <input
                type="password"
                className="form-input"
                placeholder="กรอกรหัสผ่าน"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-full"
              disabled={loading}
            >
              {loading ? (
                <><span className="spinner spinner-sm" /> กำลังเข้าสู่ระบบ...</>
              ) : (
                'เข้าสู่ระบบ'
              )}
            </button>
          </form>
        </div>

        <div className="auth-footer">
          ยังไม่มีบัญชี? <Link href="/register" style={{ fontWeight: 600 }}>เปิดร้าน (ทดลองใช้ฟรี 7 วัน)</Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="loading-overlay"><div className="spinner" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
