'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useSSE } from '@/hooks/useSSE';
import { formatPrice, formatDateTime, ORDER_STATUS } from '@/lib/utils';
import { ClipboardList } from 'lucide-react';

export default function DashboardOrdersPage() {
  const { data: session } = useSession();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all'); // all, active, completed
  const [selectedSlip, setSelectedSlip] = useState(null);

  const { data: sseData, connected } = useSSE(
    session?.user?.shopId ? `/api/orders/stream?shopId=${session.user.shopId}` : null
  );

  useEffect(() => {
    if (sseData && Array.isArray(sseData)) {
      setOrders(sseData);
      
      // Play sound for new pending_confirm order (simple implementation)
      const hasNewOrder = sseData.some(o => o.status === 'pending_confirm');
      if (hasNewOrder) {
        try {
          const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
          audio.play().catch(e => console.log('Audio play blocked by browser', e));
        } catch (e) {}
      }
    }
  }, [sseData]);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      
      if (!res.ok) {
        const data = await res.json();
        alert(data.error || 'เกิดข้อผิดพลาด');
      }
      // UI จะอัปเดตอัตโนมัติผ่าน SSE
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    }
  };

  const filteredOrders = orders.filter(order => {
    if (filter === 'active') return ['pending_confirm', 'preparing', 'ready'].includes(order.status);
    if (filter === 'completed') return ['completed', 'cancelled'].includes(order.status);
    return true; // all (exclude pending_payment)
  }).filter(o => o.status !== 'pending_payment');

  return (
    <div className="animate-fadeIn">
      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <button 
          className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('all')}
        >
          ทั้งหมด
        </button>
        <button 
          className={`btn ${filter === 'active' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('active')}
        >
          กำลังดำเนินการ
        </button>
        <button 
          className={`btn ${filter === 'completed' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('completed')}
        >
          เสร็จสิ้น/ยกเลิก
        </button>
      </div>

      {/* Orders Grid */}
      {!sseData ? (
        <div className="empty-state">
          <div className="spinner" style={{ margin: '0 auto 1rem auto' }} />
          <div className="empty-state-title">กำลังโหลดออเดอร์...</div>
          <div className="empty-state-text">กรุณารอสักครู่</div>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><ClipboardList size={48} /></div>
          <div className="empty-state-title">ไม่มีออเดอร์</div>
          <div className="empty-state-text">ยังไม่มีออเดอร์ในสถานะนี้</div>
        </div>
      ) : (
        <div className="grid grid-2 gap-md">
          {filteredOrders.map(order => (
            <div key={order.id} className="order-card">
              <div className="order-card-header">
                <div>
                  <span className={`badge badge-${ORDER_STATUS[order.status]?.color === '#10b981' ? 'success' : 'warning'}`}>
                    {ORDER_STATUS[order.status]?.label}
                  </span>
                  {order.order_type === 'dine_in' && (
                    <span className="badge" style={{ 
                      background: 'var(--primary-100)', 
                      color: 'var(--primary-700)', 
                      marginLeft: '0.375rem',
                      fontSize: '0.7rem',
                    }}>
                      ทานที่ร้าน
                    </span>
                  )}
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '0.25rem' }}>
                    {formatDateTime(order.created_at)}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  {order.table_number && (
                    <div style={{
                      background: 'linear-gradient(135deg, var(--primary-500), var(--primary-700))',
                      color: 'white',
                      padding: '0.25rem 0.75rem',
                      borderRadius: 'var(--radius-full)',
                      fontWeight: 700,
                      fontSize: '0.875rem',
                      marginBottom: '0.25rem',
                    }}>
                      โต๊ะ {order.table_number}
                    </div>
                  )}
                  {order.queue_number && (
                    <div className="order-queue-number">
                      คิว {String(order.queue_number).padStart(3, '0')}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ marginBottom: '0.75rem', fontSize: '0.875rem' }}>
                <span style={{ fontWeight: 600 }}>ออเดอร์:</span> {order.order_number}<br/>
                {order.customer_name && <><span style={{ fontWeight: 600 }}>ลูกค้า:</span> {order.customer_name}<br/></>}
                {order.table_name && <><span style={{ fontWeight: 600 }}>โต๊ะ:</span> {order.table_name}<br/></>}
              </div>

              <div style={{ 
                background: 'var(--bg-tertiary)', 
                padding: '0.75rem', 
                borderRadius: 'var(--radius-sm)',
                marginBottom: '0.75rem',
                fontSize: '0.875rem'
              }}>
                {order.items_summary}
              </div>

              <div className="order-total" style={{ marginBottom: '0.75rem' }}>
                <span>ยอดรวม</span>
                <span>{formatPrice(order.total_amount)}</span>
              </div>

              <div className="order-actions">
                {order.slip_url && (
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => setSelectedSlip(order.slip_url)}
                  >
                    ดูสลิป
                  </button>
                )}
                
                {order.status === 'pending_confirm' && (
                  <button 
                    className="btn btn-success btn-sm"
                    onClick={() => handleUpdateStatus(order.id, 'preparing')}
                    style={{ flex: 1 }}
                  >
                    ยืนยัน & รับคิว
                  </button>
                )}
                
                {order.status === 'preparing' && (
                  <button 
                    className="btn btn-primary btn-sm"
                    onClick={() => handleUpdateStatus(order.id, 'ready')}
                    style={{ flex: 1 }}
                  >
                    ทำเสร็จแล้ว
                  </button>
                )}
                
                {order.status === 'ready' && (
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleUpdateStatus(order.id, 'completed')}
                    style={{ flex: 1 }}
                  >
                    ลูกค้ารับแล้ว
                  </button>
                )}

                {['pending_confirm', 'preparing'].includes(order.status) && (
                  <button 
                    className="btn btn-ghost btn-sm text-danger"
                    onClick={() => {
                      if(confirm('แน่ใจหรือไม่ที่จะยกเลิกออเดอร์นี้?')) {
                        handleUpdateStatus(order.id, 'cancelled');
                      }
                    }}
                  >
                    ยกเลิก
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Slip Modal */}
      {selectedSlip && (
        <>
          <div className="modal-backdrop" onClick={() => setSelectedSlip(null)} />
          <div className="modal" style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', maxWidth: '400px' }}>
            <div className="modal-header">
              <h3>หลักฐานการโอนเงิน</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setSelectedSlip(null)}>✕</button>
            </div>
            <div className="modal-body" style={{ textAlign: 'center' }}>
              <img src={selectedSlip} alt="Slip" style={{ maxHeight: '60vh', margin: '0 auto', borderRadius: 'var(--radius-sm)' }} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
