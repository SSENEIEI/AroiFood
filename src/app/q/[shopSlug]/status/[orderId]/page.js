'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useSSE } from '@/hooks/useSSE';
import { formatPrice, ORDER_STATUS } from '@/lib/utils';
import { ClipboardList, CookingPot, CheckCircle, FileText, Frown, PartyPopper, Check } from 'lucide-react';

const STATUS_STEPS = [
  { key: 'pending_confirm', label: 'รอยืนยัน', icon: <ClipboardList size={16} /> },
  { key: 'preparing', label: 'กำลังทำ', icon: <CookingPot size={16} /> },
  { key: 'ready', label: 'พร้อมรับ', icon: <CheckCircle size={16} /> },
];

export default function OrderStatusPage() {
  const params = useParams();
  const { orderId } = params;

  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // SSE สำหรับ real-time update
  const { data: sseData } = useSSE(`/api/orders/stream?orderId=${orderId}`);

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  // อัปเดตจาก SSE
  useEffect(() => {
    if (sseData) {
      setOrder(prev => ({ ...prev, ...sseData }));
    }
  }, [sseData]);

  async function fetchOrder() {
    try {
      const res = await fetch(`/api/orders/${orderId}`, { cache: 'no-store' });
      const data = await res.json();
      if (data.data) {
        setOrder(data.data);
        setItems(data.data.items || []);
      }
    } catch (err) {
      console.error('Fetch order error:', err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="loading-overlay" style={{ minHeight: '100vh' }}>
        <div className="spinner" />
        <p>กำลังโหลด...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="loading-overlay" style={{ minHeight: '100vh' }}>
        <div className="empty-state-icon"><Frown size={48} /></div>
        <h3>ไม่พบออเดอร์</h3>
      </div>
    );
  }

  const currentStatus = ORDER_STATUS[order.status] || {};
  const isActive = (stepKey) => {
    const statusOrder = ['pending_confirm', 'preparing', 'ready', 'completed'];
    return statusOrder.indexOf(order.status) >= statusOrder.indexOf(stepKey);
  };

  const isCancelled = order.status === 'cancelled';

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, var(--primary-500), var(--primary-700))',
        color: 'white',
        padding: '1.5rem',
        textAlign: 'center',
      }}>
        <p style={{ opacity: 0.8, fontSize: '0.875rem' }}>{order.shop_name || 'ร้านค้า'}</p>
        {order.table_number && (
          <div style={{
            display: 'inline-block',
            background: 'rgba(255,255,255,0.2)',
            padding: '0.25rem 0.75rem',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.875rem',
            fontWeight: 600,
            marginTop: '0.25rem',
          }}>
            โต๊ะ {order.table_number}
          </div>
        )}
        <p style={{ fontSize: '0.875rem', opacity: 0.7, marginTop: '0.25rem' }}>
          ออเดอร์: {order.order_number}
        </p>
      </div>

      <div className="container-sm" style={{ padding: '1rem' }}>
        {/* Queue Display */}
        <div className="queue-display animate-slideUp">
          {order.queue_number ? (
            <>
              <p style={{ color: 'var(--text-secondary)' }}>หมายเลขคิวของคุณ</p>
              <div className="queue-number-large">{String(order.queue_number).padStart(3, '0')}</div>
            </>
          ) : (
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
              {isCancelled ? 'ออเดอร์ถูกยกเลิก' : 'รอร้านค้ายืนยัน...'}
            </p>
          )}

          <div className="queue-status-text" style={{ color: currentStatus.color, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            {currentStatus.label}
          </div>
        </div>

        {/* Status Steps */}
        {!isCancelled && order.status !== 'pending_payment' && (
          <div className="queue-progress" style={{ margin: '1.5rem 0' }}>
            {STATUS_STEPS.map((step, i) => (
              <div key={step.key} style={{ display: 'flex', alignItems: 'center' }}>
                <div className={`queue-step ${isActive(step.key) ? (order.status === step.key ? 'active' : 'completed') : ''}`}>
                  <div className="queue-step-dot">{step.icon}</div>
                  <div className="queue-step-label">{step.label}</div>
                </div>
                {i < STATUS_STEPS.length - 1 && (
                  <div className={`queue-step-line ${isActive(STATUS_STEPS[i + 1].key) ? 'active' : ''}`} />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Order Details */}
        <div className="card" style={{ marginTop: '1rem' }}>
          <div className="card-header" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ClipboardList size={20} /> รายการอาหาร
          </div>
          <div className="card-body">
            <ul className="order-items-list">
              {items.map((item, i) => (
                <li key={i}>
                  <span>
                    {item.menu_name} x{item.quantity}
                    {item.special_instructions && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: 'var(--primary-500)', marginTop: '0.25rem' }}>
                        <FileText size={12} /> {item.special_instructions}
                      </span>
                    )}
                  </span>
                  <span>{formatPrice(item.unit_price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="order-total">
              <span>รวมทั้งหมด</span>
              <span>{formatPrice(order.total_amount)}</span>
            </div>
          </div>
        </div>

        {/* Completed message */}
        {order.status === 'ready' && (
          <div style={{
            marginTop: '1.5rem',
            padding: '1.5rem',
            background: 'var(--success-50)',
            borderRadius: 'var(--radius-lg)',
            textAlign: 'center',
          }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem', color: 'var(--success-600)' }}>
              <PartyPopper size={48} />
            </div>
            <h3 style={{ color: 'var(--success-700)' }}>อาหารพร้อมแล้ว!</h3>
            <p style={{ color: 'var(--success-600)', fontSize: '0.875rem' }}>
              {order.table_mode === 'serve' && order.table_number
                ? `อาหารกำลังเสิร์ฟไปที่โต๊ะ ${order.table_number} ของคุณ`
                : 'กรุณารับอาหารที่เคาน์เตอร์'
              }
            </p>
          </div>
        )}

        {order.status === 'completed' && (
          <div style={{
            marginTop: '1.5rem',
            padding: '1rem',
            textAlign: 'center',
            color: 'var(--text-secondary)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <CheckCircle size={20} /> ออเดอร์เสร็จสมบูรณ์ ขอบคุณที่ใช้บริการ!
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
