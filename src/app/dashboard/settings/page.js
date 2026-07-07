'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { QRCodeSVG } from 'qrcode.react';
import Swal from 'sweetalert2';

export default function DashboardSettingsPage() {
  const { data: session } = useSession();
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [form, setForm] = useState({
    name: '',
    description: '',
    promptpayId: '',
    promptpayName: '',
    isOpen: true,
  });

  const shopUrl = typeof window !== 'undefined' ? `${window.location.origin}/q/${shop?.slug}` : '';

  useEffect(() => {
    if (session?.user?.shopId) {
      fetchShop();
    }
  }, [session]);

  async function fetchShop() {
    try {
      const res = await fetch(`/api/shops/${session.user.shopId}`);
      const data = await res.json();
      if (data.data) {
        setShop(data.data);
        setForm({
          name: data.data.name,
          description: data.data.description || '',
          promptpayId: data.data.promptpay_id || '',
          promptpayName: data.data.promptpay_name || '',
          isOpen: data.data.is_open,
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/shops/${session.user.shopId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      
      const result = await res.json().catch(() => ({}));

      if (res.ok) {
        if (result.data) {
          setShop(result.data);
          setForm({
            name: result.data.name,
            description: result.data.description || '',
            promptpayId: result.data.promptpay_id || '',
            promptpayName: result.data.promptpay_name || '',
            isOpen: result.data.is_open,
          });
          window.dispatchEvent(new CustomEvent('shop-updated', { detail: result.data }));
        } else {
          await fetchShop();
        }

        Swal.fire({
          icon: 'success',
          title: 'สำเร็จ',
          text: 'บันทึกการตั้งค่าสำเร็จ',
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'พบข้อผิดพลาด',
          text: result.error || 'เกิดข้อผิดพลาด',
        });
      }
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'พบข้อผิดพลาด',
        text: 'เกิดข้อผิดพลาดในการเชื่อมต่อ',
      });
    } finally {
      setSaving(false);
    }
  };

  const downloadQR = () => {
    const svg = document.getElementById('shop-qr-code');
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `QR-${shop.name}.png`;
      downloadLink.href = `${pngFile}`;
      downloadLink.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  if (loading) return <div className="loading-overlay"><div className="spinner" /></div>;

  return (
    <div className="grid grid-2 gap-xl animate-fadeIn">
      {/* Settings Form */}
      <div className="card">
        <div className="card-header">ตั้งค่าร้านค้า</div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
              <div className="switch-container">
                <label className="switch">
                  <input 
                    type="checkbox" 
                    checked={form.isOpen}
                    onChange={(e) => setForm({...form, isOpen: e.target.checked})}
                  />
                  <span className="slider round"></span>
                </label>
              </div>
              <div>
                <div style={{ fontWeight: 600 }}>{form.isOpen ? 'ร้านเปิดให้บริการ' : 'ร้านปิดให้บริการ'}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  เปิด/ปิด การรับออเดอร์จากลูกค้า
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">ชื่อร้านค้า *</label>
              <input 
                type="text" 
                className="form-input" 
                required 
                value={form.name}
                onChange={e => setForm({...form, name: e.target.value})}
              />
            </div>

            <div className="form-group">
              <label className="form-label">คำอธิบายร้าน</label>
              <textarea 
                className="form-textarea" 
                rows="3"
                value={form.description}
                onChange={e => setForm({...form, description: e.target.value})}
              />
            </div>

            <hr style={{ margin: '1.5rem 0', borderColor: 'var(--border-light)' }} />
            
            <h4 style={{ marginBottom: '1rem' }}>ตั้งค่าการชำระเงิน</h4>

            <div className="form-group">
              <label className="form-label">เบอร์พร้อมเพย์</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="เบอร์โทร 10 หลัก หรือ เลขบัตร 13 หลัก"
                value={form.promptpayId}
                onChange={e => setForm({...form, promptpayId: e.target.value})}
              />
            </div>

            <div className="form-group">
              <label className="form-label">ชื่อบัญชีพร้อมเพย์</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="ชื่อที่แสดงให้ลูกค้าเห็นตอนโอน"
                value={form.promptpayName}
                onChange={e => setForm({...form, promptpayName: e.target.value})}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
              {saving ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่า'}
            </button>
          </form>
        </div>
      </div>

      {/* QR Code Section */}
      <div>
        <div className="card" style={{ textAlign: 'center', position: 'sticky', top: '1.5rem' }}>
          <div className="card-header">QR Code ร้านค้า</div>
          <div className="card-body">
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
              พิมพ์ QR Code นี้ไปวางไว้ที่โต๊ะหรือหน้าร้าน เพื่อให้ลูกค้าสแกนสั่งอาหาร
            </p>
            
            <div style={{ background: 'white', padding: '1rem', display: 'inline-block', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', marginBottom: '1.5rem' }}>
              <QRCodeSVG 
                key={shopUrl}
                id="shop-qr-code"
                value={shopUrl} 
                size={200}
                level="M"
                includeMargin={true}
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ fontWeight: 600, fontSize: '1.125rem' }}>{shop?.name}</div>
              <a href={shopUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.875rem', color: 'var(--primary-600)' }}>
                {shopUrl}
              </a>
            </div>

            <button className="btn btn-secondary btn-full" onClick={downloadQR}>
              ดาวน์โหลด QR Code
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
