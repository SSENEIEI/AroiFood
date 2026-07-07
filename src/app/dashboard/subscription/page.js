'use client';

import { useState, useEffect } from 'react';
import { formatPrice, formatDate, isSubscriptionActive } from '@/lib/utils';
import { prepareImageForUpload } from '@/lib/client-image';
import { CheckCircle, AlertTriangle, Camera } from 'lucide-react';
import Swal from 'sweetalert2';

export default function DashboardSubscriptionPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [slipFile, setSlipFile] = useState(null);
  const [slipPreview, setSlipPreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [adminPromptpay, setAdminPromptpay] = useState({ id: '', name: '' });
  const [qrCode, setQrCode] = useState('');

  useEffect(() => {
    fetchSub();
  }, []);

  async function fetchSub() {
    try {
      const res = await fetch('/api/subscription', { cache: 'no-store' });
      const d = await res.json();
      if (d.data) {
        setData(d.data);
        if (d.data.adminPromptpay) {
          setAdminPromptpay(d.data.adminPromptpay);
          fetchQR(d.data.adminPromptpay.id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchQR(id) {
    try {
      const res = await fetch(`/api/qr/promptpay?id=${id}&amount=50`, { cache: 'no-store' });
      const d = await res.json();
      if (d.data && d.data.qrDataUrl) {
        setQrCode(d.data.qrDataUrl);
      }
    } catch (err) {
      console.error('Failed to load QR');
    }
  }

  const handleSlipChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const preparedFile = await prepareImageForUpload(file);
        setSlipFile(preparedFile);
        setSlipPreview(URL.createObjectURL(preparedFile));
      } catch (err) {
        e.target.value = '';
        await Swal.fire({
          icon: 'error',
          title: 'พบข้อผิดพลาด',
          text: err.message || 'ไม่สามารถเตรียมรูปภาพได้',
        });
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!slipFile) return;

    setUploading(true);
    try {
      // 1. Upload Slip
      const formData = new FormData();
      formData.append('file', slipFile);
      formData.append('type', 'slips');
      
      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      let uploadData;
      try {
        uploadData = await uploadRes.json();
      } catch (e) {
        throw new Error('อัปโหลดล้มเหลว (เซิร์ฟเวอร์ตอบกลับผิดพลาด)');
      }
      
      if (!uploadRes.ok) throw new Error(uploadData.error || 'Upload error');

      // 2. Submit Transaction
      const res = await fetch('/api/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slipUrl: uploadData.data.url }),
      });

      if (res.ok) {
        await Swal.fire({
          icon: 'success',
          title: 'สำเร็จ',
          text: 'ส่งหลักฐานสำเร็จ กรุณารอผู้ดูแลระบบตรวจสอบ',
        });
        setIsModalOpen(false);
        setSlipFile(null);
        setSlipPreview('');
        fetchSub();
      } else {
        let err;
        try {
          err = await res.json();
        } catch(e) {
          err = { error: 'เซิร์ฟเวอร์ไม่ตอบสนองรูปแบบที่ถูกต้อง (อาจจะฐานข้อมูลล่ม)' };
        }
        await Swal.fire({
          icon: 'error',
          title: 'พบข้อผิดพลาด',
          text: err.error || 'เกิดข้อผิดพลาด',
        });
      }
    } catch (err) {
      await Swal.fire({
        icon: 'error',
        title: 'พบข้อผิดพลาด',
        text: err.message || 'เกิดข้อผิดพลาด',
      });
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <div className="loading-overlay"><div className="spinner" /></div>;

  const sub = data?.subscription;
  const active = isSubscriptionActive(sub?.subscription_expire_date);

  return (
    <div className="animate-fadeIn max-w-2xl mx-auto">
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-body" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
          <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
            {active ? <CheckCircle size={48} color="var(--success-600)" /> : <AlertTriangle size={48} color="var(--danger-600)" />}
          </div>
          <h2 style={{ marginBottom: '0.5rem' }}>
            สถานะ: <span style={{ color: active ? 'var(--success-600)' : 'var(--danger-600)' }}>
              {active ? 'ใช้งานได้' : 'หมดอายุ'}
            </span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', marginBottom: '1.5rem' }}>
            ใช้งานได้ถึงวันที่ {formatDate(sub?.subscription_expire_date)}
          </p>

          <button 
            className="btn btn-primary btn-lg" 
            onClick={() => setIsModalOpen(true)}
          >
            ต่ออายุการใช้งาน (50 บาท/เดือน)
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-header">ประวัติการชำระเงิน</div>
        <div className="table-container bg-white">
          <table className="table">
            <thead>
              <tr>
                <th>วันที่</th>
                <th>จำนวนเงิน</th>
                <th>สถานะ</th>
              </tr>
            </thead>
            <tbody>
              {data?.transactions?.length === 0 ? (
                <tr>
                  <td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-tertiary)' }}>ไม่พบประวัติ</td>
                </tr>
              ) : (
                data?.transactions?.map(t => (
                  <tr key={t.id}>
                    <td>{formatDate(t.created_at)}</td>
                    <td>{formatPrice(t.amount)}</td>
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

      {isModalOpen && (
        <>
          <div className="modal-backdrop" onClick={() => setIsModalOpen(false)} />
          <div className="modal" style={{ position: 'fixed', top: '5vh', left: '50%', transform: 'translateX(-50%)' }}>
            <form onSubmit={handleSubmit}>
              <div className="modal-header">
                <h3>ต่ออายุการใช้งาน</h3>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setIsModalOpen(false)}>✕</button>
              </div>
              <div className="modal-body text-center">
                <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                  โอนเงิน 50 บาท ไปที่บัญชีด้านล่างเพื่อต่ออายุ 30 วัน
                </p>
                <div style={{ background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
                  {qrCode && (
                    <div style={{ background: 'white', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'inline-block', marginBottom: '1rem' }}>
                      <img src={qrCode} alt="PromptPay QR" style={{ width: '200px', height: '200px' }} />
                    </div>
                  )}
                  <div style={{ fontWeight: 600, fontSize: '1.25rem' }}>พร้อมเพย์: {adminPromptpay.id}</div>
                  <div style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>ชื่อบัญชี: {adminPromptpay.name}</div>
                  
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button 
                      type="button" 
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        navigator.clipboard.writeText(adminPromptpay.id);
                        Swal.fire({
                          icon: 'success',
                          title: 'คัดลอกสำเร็จ',
                          text: 'คัดลอกเบอร์พร้อมเพย์แล้ว',
                          timer: 1500,
                          showConfirmButton: false,
                        });
                      }}
                    >
                      คัดลอกเบอร์
                    </button>
                  </div>
                </div>

                <label className="slip-upload" style={{ display: 'inline-block', padding: '1rem', width: '100%' }}>
                  {slipPreview ? (
                    <img src={slipPreview} alt="Slip" style={{ height: '200px', objectFit: 'contain', margin: '0 auto' }} />
                  ) : (
                    <div style={{ padding: '2rem 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{ marginBottom: '0.5rem' }}><Camera size={32} /></div>
                      <div>แนบสลิปการโอนเงิน</div>
                    </div>
                  )}
                  <input type="file" accept="image/*" onChange={handleSlipChange} style={{ display: 'none' }} />
                </label>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>ยกเลิก</button>
                <button type="submit" className="btn btn-primary" disabled={uploading || !slipFile}>
                  {uploading ? 'กำลังส่ง...' : 'ยืนยันการชำระเงิน'}
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
