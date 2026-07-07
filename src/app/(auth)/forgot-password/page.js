'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import Swal from 'sweetalert2';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: data.error });
      } else {
        setSent(true);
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
          <h1>ลืมรหัสผ่าน</h1>
          <p>กรอกอีเมลเพื่อรับลิงก์รีเซ็ตรหัสผ่าน</p>
        </div>

        <div className="auth-body">
          {sent ? (
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              <CheckCircle size={56} color="var(--success-600, #16a34a)" style={{ marginBottom: '1rem' }} />
              <h3 style={{ margin: '0 0 0.5rem', color: 'var(--text-primary)' }}>ส่งอีเมลเรียบร้อย!</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, margin: '0 0 1.5rem' }}>
                หากอีเมล <strong>{email}</strong> มีอยู่ในระบบ<br />
                เราได้ส่งลิงก์รีเซ็ตรหัสผ่านให้แล้ว<br />
                กรุณาตรวจสอบกล่องจดหมาย (รวมถึง Spam)
              </p>
              <Link href="/login" className="btn btn-primary btn-full">
                กลับไปหน้าเข้าสู่ระบบ
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">อีเมลที่สมัครไว้</label>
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

              <button
                type="submit"
                className="btn btn-primary btn-lg btn-full"
                disabled={loading}
                style={{ marginBottom: '1rem' }}
              >
                {loading ? (
                  <><span className="spinner spinner-sm" /> กำลังส่งอีเมล...</>
                ) : (
                  'ส่งลิงก์รีเซ็ตรหัสผ่าน'
                )}
              </button>
            </form>
          )}
        </div>

        <div className="auth-footer">
          <Link href="/login" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem', fontWeight: 500 }}>
            <ArrowLeft size={15} /> กลับไปหน้าเข้าสู่ระบบ
          </Link>
        </div>
      </div>
    </div>
  );
}
