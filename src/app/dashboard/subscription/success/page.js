'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { CheckCircle, ArrowRight, Loader } from 'lucide-react';

function SuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get('session_id');
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    let timer;
    if (sessionId) {
      // เรียก API ตรวจสอบและอัปเดต DB ทันที โดยไม่ต้องรอ Webhook
      fetch(`/api/stripe/verify?session_id=${sessionId}`)
        .then(res => res.json())
        .then(() => {
          // หน่วงเวลาให้ผู้ใช้อ่านข้อความนิดนึง แล้วกลับไปหน้าหลัก
          timer = setInterval(() => {
            setCountdown(c => {
              if (c <= 1) {
                clearInterval(timer);
                router.push('/dashboard/subscription');
                return 0;
              }
              return c - 1;
            });
          }, 1000);
        })
        .catch(console.error);
    } else {
      router.push('/dashboard/subscription');
    }
    
    return () => clearInterval(timer);
  }, [sessionId, router]);

  return (
    <div className="animate-fadeIn max-w-lg mx-auto" style={{ textAlign: 'center', paddingTop: '4rem' }}>
      <div className="card">
        <div className="card-body" style={{ padding: '3rem 2rem' }}>
          {/* Icon */}
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: 'var(--success-50, #f0fdf4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem',
          }}>
            <CheckCircle size={48} color="var(--success-600, #16a34a)" />
          </div>

          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.75rem' }}>
            ชำระเงินสำเร็จ!
          </h1>

          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '1.1rem' }}>
            ระบบได้รับการชำระเงินของคุณแล้ว<br />
            การใช้งาน AroiFood ของคุณได้รับการต่ออายุเรียบร้อยแล้ว
          </p>

          {sessionId && (
            <div style={{
              background: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-md)',
              padding: '0.75rem 1rem',
              marginBottom: '1.5rem',
              fontSize: '0.8rem',
              color: 'var(--text-tertiary)',
              wordBreak: 'break-all',
            }}>
              Transaction ID: {sessionId}
            </div>
          )}

          <button
            onClick={() => router.push('/dashboard/subscription')}
            className="btn btn-primary btn-lg"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
          >
            ดูสถานะการใช้งาน
            <ArrowRight size={18} />
          </button>

          <p style={{ marginTop: '1rem', color: 'var(--text-tertiary)', fontSize: '0.875rem' }}>
            กำลังนำคุณกลับในอีก {countdown} วินาที...
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SubscriptionSuccessPage() {
  return (
    <Suspense fallback={
      <div className="loading-overlay">
        <div className="spinner" />
      </div>
    }>
      <SuccessContent />
    </Suspense>
  );
}
