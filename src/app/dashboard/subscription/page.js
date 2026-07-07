'use client';

import { useState, useEffect, Suspense } from 'react';
import { formatPrice, formatDate, isSubscriptionActive } from '@/lib/utils';
import { CheckCircle, AlertTriangle, Zap, Calendar, Star } from 'lucide-react';
import Swal from 'sweetalert2';
import { useSearchParams } from 'next/navigation';

function SubscriptionContent() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const searchParams = useSearchParams();

  useEffect(() => {
    fetchSub();
    if (searchParams.get('cancelled') === 'true') {
      Swal.fire({
        icon: 'info',
        title: 'ยกเลิกการชำระเงิน',
        text: 'คุณยกเลิกการชำระเงิน สามารถเลือกชำระใหม่ได้ตลอดเวลา',
        confirmButtonText: 'ตกลง',
      });
    }
  }, []);

  async function fetchSub() {
    try {
      const res = await fetch('/api/subscription', { cache: 'no-store' });
      const d = await res.json();
      if (d.data) setData(d.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handlePayment(plan) {
    setPaying(true);
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || 'เกิดข้อผิดพลาด');
      }

      if (json.url) {
        window.location.href = json.url;
      }
    } catch (err) {
      await Swal.fire({
        icon: 'error',
        title: 'พบข้อผิดพลาด',
        text: err.message || 'ไม่สามารถเปิดหน้าชำระเงินได้ กรุณาลองใหม่อีกครั้ง',
      });
      setPaying(false);
    }
  }

  if (loading) return <div className="loading-overlay"><div className="spinner" /></div>;

  const sub = data?.subscription;
  const active = isSubscriptionActive(sub?.subscription_expire_date);

  return (
    <div className="animate-fadeIn max-w-2xl mx-auto">
      {/* สถานะปัจจุบัน */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-body" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
          <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
            {active
              ? <CheckCircle size={48} color="var(--success-600)" />
              : <AlertTriangle size={48} color="var(--danger-600)" />}
          </div>
          <h2 style={{ marginBottom: '0.5rem' }}>
            สถานะ:{' '}
            <span style={{ color: active ? 'var(--success-600)' : 'var(--danger-600)' }}>
              {active ? 'ใช้งานได้' : 'หมดอายุ'}
            </span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem' }}>
            {sub?.subscription_expire_date
              ? `ใช้งานได้ถึงวันที่ ${formatDate(sub.subscription_expire_date)}`
              : 'ยังไม่มีข้อมูลการสมัครใช้งาน'}
          </p>
        </div>
      </div>

      {/* เลือกแพ็กเกจ */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <Zap size={18} style={{ display: 'inline', marginRight: '0.5rem' }} />
          เลือกแพ็กเกจต่ออายุการใช้งาน
        </div>
        <div className="card-body">
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', textAlign: 'center' }}>
            ชำระเงินผ่าน Stripe — รองรับ PromptPay และบัตรเครดิต/เดบิต<br />
            <span style={{ fontSize: '0.875rem', color: 'var(--success-600)' }}>✨ ชำระเงินสำเร็จ ใช้งานได้ทันที ไม่ต้องรออนุมัติ</span>
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            {/* แพ็กเกจรายเดือน */}
            <div style={{
              border: '2px solid var(--border-color)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.5rem',
              textAlign: 'center',
              transition: 'border-color 0.2s',
            }}>
              <div style={{ marginBottom: '0.5rem' }}>
                <Calendar size={28} color="var(--primary-600)" />
              </div>
              <div style={{ fontWeight: 700, fontSize: '1.125rem', marginBottom: '0.25rem' }}>รายเดือน</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary-600)', marginBottom: '0.25rem' }}>
                ฿50
              </div>
              <div style={{ color: 'var(--text-tertiary)', fontSize: '0.875rem', marginBottom: '1rem' }}>
                ต่อเดือน (30 วัน)
              </div>
              <button
                className="btn btn-outline"
                style={{ width: '100%' }}
                disabled={paying}
                onClick={() => handlePayment('monthly')}
              >
                {paying ? 'กำลังโหลด...' : 'เลือกแพ็กเกจนี้'}
              </button>
            </div>

            {/* แพ็กเกจรายปี */}
            <div style={{
              border: '2px solid var(--primary-500)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.5rem',
              textAlign: 'center',
              background: 'var(--primary-50, #eff6ff)',
              position: 'relative',
            }}>
              <div style={{
                position: 'absolute',
                top: '-12px',
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'var(--primary-600)',
                color: 'white',
                fontSize: '0.75rem',
                fontWeight: 700,
                padding: '2px 12px',
                borderRadius: '999px',
                whiteSpace: 'nowrap',
              }}>
                ⭐ ประหยัดสุด
              </div>
              <div style={{ marginBottom: '0.5rem', marginTop: '0.5rem' }}>
                <Star size={28} color="var(--primary-600)" />
              </div>
              <div style={{ fontWeight: 700, fontSize: '1.125rem', marginBottom: '0.25rem' }}>รายปี</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary-600)', marginBottom: '0.25rem' }}>
                ฿500
              </div>
              <div style={{ color: 'var(--text-tertiary)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                ต่อปี (365 วัน)
              </div>
              <div style={{
                fontSize: '0.8rem',
                color: 'var(--success-600, #16a34a)',
                fontWeight: 600,
                marginBottom: '1rem',
              }}>
                ประหยัด ฿100 เทียบกับรายเดือน
              </div>
              <button
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={paying}
                onClick={() => handlePayment('yearly')}
              >
                {paying ? 'กำลังโหลด...' : 'เลือกแพ็กเกจนี้'}
              </button>
            </div>
          </div>

          <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
            🔒 ชำระเงินปลอดภัยผ่าน Stripe — ไม่เก็บข้อมูลบัตรของคุณ
          </p>
        </div>
      </div>

      {/* ประวัติการชำระเงิน */}
      <div className="card">
        <div className="card-header">ประวัติการชำระเงิน</div>
        <div className="table-container bg-white">
          <table className="table">
            <thead>
              <tr>
                <th>วันที่</th>
                <th>จำนวนเงิน</th>
                <th>ช่องทาง</th>
                <th>สถานะ</th>
              </tr>
            </thead>
            <tbody>
              {data?.transactions?.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-tertiary)' }}>ไม่พบประวัติ</td>
                </tr>
              ) : (
                data?.transactions?.map(t => (
                  <tr key={t.id}>
                    <td>{formatDate(t.created_at)}</td>
                    <td>{formatPrice(t.amount)}</td>
                    <td>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {t.payment_method === 'stripe' ? '💳 Stripe' : '📱 PromptPay'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${t.status === 'confirmed' ? 'success' : t.status === 'rejected' ? 'danger' : 'warning'}`}>
                        {t.status === 'confirmed' ? 'สำเร็จ' : t.status === 'rejected' ? 'ปฏิเสธ' : 'รอตรวจสอบ'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function DashboardSubscriptionPage() {
  return (
    <Suspense fallback={<div className="loading-overlay"><div className="spinner" /></div>}>
      <SubscriptionContent />
    </Suspense>
  );
}
