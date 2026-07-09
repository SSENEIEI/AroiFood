'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { formatPrice } from '@/lib/utils';
import { prepareImageForUpload } from '@/lib/client-image';
import { ClipboardList, CreditCard, Store, AlertTriangle, Paperclip, Camera, CheckCircle, FileText } from 'lucide-react';

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const { shopSlug } = params;

  const [cartData, setCartData] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [slipFile, setSlipFile] = useState(null);
  const [slipPreview, setSlipPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: สรุป, 2: QR+สลิป, 3: ส่งแล้ว
  const [orderId, setOrderId] = useState(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const stored = sessionStorage.getItem('cart');
    if (!stored) {
      router.push(`/q/${shopSlug}`);
      return;
    }
    const data = JSON.parse(stored);
    setCartData(data);

    // สร้าง PromptPay QR
    if (data.promptpayId) {
      fetchQR(data.promptpayId, data.totalAmount);
    }
  }, [shopSlug]);

  async function fetchQR(id, amount) {
    try {
      const res = await fetch(`/api/qr/promptpay?id=${id}&amount=${amount}`);
      const data = await res.json();
      if (data.data?.qrDataUrl) {
        setQrDataUrl(data.data.qrDataUrl);
      }
    } catch (err) {
      console.error('QR Error:', err);
    }
  }

  async function handleSlipChange(e) {
    const file = e.target.files[0];
    if (file) {
      try {
        const preparedFile = await prepareImageForUpload(file);
        setSlipFile(preparedFile);
        setSlipPreview(URL.createObjectURL(preparedFile));
        setError('');
      } catch (err) {
        e.target.value = '';
        setError(err.message || 'ไม่สามารถเตรียมรูปภาพได้');
      }
    }
  }

  async function handleCreateOrder() {
    setLoading(true);
    setError('');

    try {
      // 1. สร้าง order
      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopId: cartData.shopId,
          items: cartData.items.map(item => ({
            menuId: item.menuId,
            quantity: item.quantity,
            specialInstructions: item.specialInstructions,
          })),
          customerName: customerName || null,
          customerPhone: customerPhone || null,
          tableNumber: cartData.tableNumber || null,
          orderType: cartData.tableNumber ? 'dine_in' : 'takeaway',
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.error);

      setOrderId(orderData.data.orderId);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleUploadSlip() {
    if (!slipFile) {
      setError('กรุณาแนบสลิปการโอนเงิน');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('slip', slipFile);

      const res = await fetch(`/api/orders/${orderId}/slip`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // ลบ cart
      sessionStorage.removeItem('cart');

      // ไปหน้าติดตามสถานะ
      router.push(`/q/${shopSlug}/status/${orderId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (!cartData) {
    return (
      <div className="loading-overlay" style={{ minHeight: '100vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Header */}
      <div style={{
        background: 'var(--bg-secondary)',
        padding: '1rem',
        borderBottom: '1px solid var(--border-light)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
      }}>
        <button className="btn btn-ghost btn-icon" onClick={() => router.back()}>←</button>
        <h2 style={{ fontSize: '1.125rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {step === 1 ? <><ClipboardList size={20} /> ยืนยันรายการ</> : <><CreditCard size={20} /> ชำระเงิน</>}
        </h2>
      </div>

      <div className="container-sm" style={{ padding: '1rem' }}>
        {error && (
          <div style={{
            padding: '0.75rem 1rem',
            background: 'var(--danger-50)',
            color: 'var(--danger-600)',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.875rem',
            marginBottom: '1rem',
          }}>
            ❌ {error}
          </div>
        )}

        {/* Step 1: สรุปรายการ */}
        {step === 1 && (
          <div className="animate-fadeIn">
            <div className="card" style={{ marginBottom: '1rem' }}>
              <div className="card-header" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Store size={20} /> {cartData.shopName}</div>
              <div className="card-body">
                <ul className="order-items-list">
                  {cartData.items.map((item, i) => (
                    <li key={i}>
                      <span>
                        {item.menuName} x{item.quantity}
                        {item.specialInstructions && (
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: 'var(--primary-500)', marginTop: '0.25rem' }}>
                            <FileText size={12} /> {item.specialInstructions}
                          </span>
                        )}
                      </span>
                      <span>{formatPrice(item.price * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <div className="order-total">
                  <span>รวมทั้งหมด</span>
                  <span>{formatPrice(cartData.totalAmount)}</span>
                </div>
              </div>
            </div>

            {/* Table info */}
            {cartData.tableNumber && (
              <div className="card" style={{ marginBottom: '1rem' }}>
                <div className="card-body" style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  background: 'var(--primary-50)',
                  borderRadius: 'var(--radius-md)',
                }}>
                  <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-500)' }}>T</span>
                  <div>
                    <div style={{ fontWeight: 600 }}>โต๊ะ {cartData.tableNumber}</div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                      {cartData.tableMode === 'serve'
                        ? 'อาหารจะถูกเสิร์ฟถึงโต๊ะของคุณ'
                        : 'กรุณารับอาหารที่เคาน์เตอร์เมื่อพร้อม'
                      }
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Customer info (optional) */}
            <div className="card" style={{ marginBottom: '1rem' }}>
              <div className="card-body">
                <div className="form-group">
                  <label className="form-label">ชื่อ (ไม่จำเป็น)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="ชื่อเรียก เช่น คุณเอ"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">เบอร์โทร (ไม่จำเป็น)</label>
                  <input
                    type="tel"
                    className="form-input"
                    placeholder="08x-xxx-xxxx"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <button
              className="btn btn-primary btn-lg btn-full"
              onClick={handleCreateOrder}
              disabled={loading}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
            >
              {loading ? (
                <><span className="spinner spinner-sm" /> กำลังสร้างออเดอร์...</>
              ) : (
                <><CreditCard size={20} /> ชำระเงิน {formatPrice(cartData.totalAmount)}</>
              )}
            </button>
          </div>
        )}

        {/* Step 2: QR Code + อัปโหลดสลิป */}
        {step === 2 && (
          <div className="animate-fadeIn">
            {/* PromptPay QR */}
            <div className="qr-card" style={{ marginBottom: '1.5rem' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                สแกนจ่ายด้วยแอปธนาคาร
              </p>

              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="PromptPay QR Code"
                  style={{ width: '250px', height: '250px', margin: '0 auto' }}
                />
              ) : (
                <div style={{ padding: '2rem', color: 'var(--warning-600)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                  <AlertTriangle size={32} /><br />ร้านค้ายังไม่ได้ตั้งค่า PromptPay<br />
                  กรุณาโอนเงินตามยอดด้านล่าง
                </div>
              )}

              <div className="qr-amount">{formatPrice(cartData.totalAmount)}</div>
              
              {cartData.promptpayId && (
                <div className="qr-label">
                  {cartData.promptpayName && <div style={{ fontWeight: 600 }}>{cartData.promptpayName}</div>}
                  <div>พร้อมเพย์: {cartData.promptpayId}</div>
                </div>
              )}
            </div>

            {/* Upload Slip */}
            <div className="card" style={{ marginBottom: '1rem' }}>
              <div className="card-body">
                <h4 style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Paperclip size={20} /> แนบสลิปการโอน</h4>

                <label className="slip-upload" htmlFor="slip-input">
                  {slipPreview ? (
                    <img src={slipPreview} alt="สลิป" className="slip-preview" />
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                      <Camera size={32} color="var(--text-tertiary)" />
                      <div className="slip-upload-text">
                        แตะเพื่อถ่ายรูปหรือเลือกสลิป
                      </div>
                    </div>
                  )}
                  <input
                    id="slip-input"
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleSlipChange}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            </div>

            <button
              className="btn btn-success btn-lg btn-full"
              onClick={handleUploadSlip}
              disabled={loading || !slipFile}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
            >
              {loading ? (
                <><span className="spinner spinner-sm" /> กำลังส่ง...</>
              ) : (
                <><CheckCircle size={20} /> ส่งสลิปและเข้าคิว</>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
