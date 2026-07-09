'use client';

import { useState, useEffect, useRef } from 'react';
import { formatPrice, formatDate, isSubscriptionActive } from '@/lib/utils';
import { Store, CheckCircle, CircleDollarSign, Clock, MessageCircle, Send, X } from 'lucide-react';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlip, setSelectedSlip] = useState(null);

  const [supportShops, setSupportShops] = useState([]);
  const [selectedChatShop, setSelectedChatShop] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [newChatMessage, setNewChatMessage] = useState('');
  const chatMessagesEndRef = useRef(null);

  // Poll support shops
  useEffect(() => {
    const interval = setInterval(fetchSupportShops, 5000);
    return () => clearInterval(interval);
  }, []);

  // Poll chat messages if a shop is selected
  useEffect(() => {
    if (!selectedChatShop) return;
    const interval = setInterval(() => fetchChatMessages(selectedChatShop.id), 5000);
    return () => clearInterval(interval);
  }, [selectedChatShop]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (chatMessagesEndRef.current) {
      chatMessagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages]);

  const fetchSupportShops = async () => {
    try {
      const res = await fetch('/api/support');
      const data = await res.json();
      if (data.data) setSupportShops(data.data);
    } catch (err) {}
  };

  const fetchChatMessages = async (shopId) => {
    try {
      const res = await fetch(`/api/support?shopId=${shopId}`);
      const data = await res.json();
      if (data.data) setChatMessages(data.data);
    } catch (err) {}
  };

  const openChat = (shop) => {
    setSelectedChatShop(shop);
    fetchChatMessages(shop.id);
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!newChatMessage.trim() || !selectedChatShop) return;

    const tempMsg = {
      id: Date.now(),
      sender: 'admin',
      message: newChatMessage,
      created_at: new Date().toISOString()
    };
    
    setChatMessages(prev => [...prev, tempMsg]);
    setNewChatMessage('');

    try {
      await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: tempMsg.message, shopId: selectedChatShop.id }),
      });
      await fetchChatMessages(selectedChatShop.id);
      await fetchSupportShops();
    } catch (error) {}
  };

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [statsRes, shopsRes] = await Promise.all([
        fetch('/api/admin/stats'),
        fetch('/api/admin/shops'),
        fetchSupportShops()
      ]);
      const statsData = await statsRes.json();
      const shopsData = await shopsRes.json();
      
      setStats(statsData.data);
      setShops(shopsData.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleTransaction = async (txId, action) => {
    if (!confirm(`ยืนยันการ ${action === 'confirm' ? 'อนุมัติ' : 'ปฏิเสธ'} รายการนี้?`)) return;
    try {
      await fetch('/api/admin/transactions', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactionId: txId, action }),
      });
      fetchData();
    } catch (err) {
      alert('เกิดข้อผิดพลาด');
    }
  };

  const handleShopAction = async (shopId, action) => {
    if (!confirm(`ยืนยันการ ${action} ร้านค้านี้?`)) return;
    try {
      await fetch('/api/admin/shops', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shopId, action }),
      });
      fetchData();
    } catch (err) {
      alert('เกิดข้อผิดพลาด');
    }
  };

  if (loading) return <div className="loading-overlay"><div className="spinner" /></div>;

  return (
    <div className="animate-fadeIn" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Admin Dashboard</h1>
        <p style={{ color: 'var(--text-secondary)' }}>ภาพรวมระบบ การจัดการร้านค้า และการชำระเงิน</p>
      </div>

      {/* Overview Stats */}
      <div className="stats-grid mb-xl" style={{ gap: '1.5rem' }}>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ background: 'var(--info-50)', color: 'var(--info-600)' }}><Store size={24} /></div>
          <div className="stat-card-value">{stats?.totalShops}</div>
          <div className="stat-card-label">ร้านค้าทั้งหมด</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ background: 'var(--success-50)', color: 'var(--success-600)' }}><CheckCircle size={24} /></div>
          <div className="stat-card-value">{stats?.activeShops}</div>
          <div className="stat-card-label">ร้านที่ใช้งานได้</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ background: 'var(--primary-50)', color: 'var(--primary-600)' }}><CircleDollarSign size={24} /></div>
          <div className="stat-card-value">{formatPrice(stats?.totalRevenue)}</div>
          <div className="stat-card-label">รายได้รวม (ค่าเช่า)</div>
        </div>
        <div className="stat-card" style={stats?.pendingTransactions > 0 ? { border: '1px solid var(--warning-400)', background: 'var(--warning-50)' } : {}}>
          <div className="stat-card-icon" style={{ background: stats?.pendingTransactions > 0 ? 'var(--warning-100)' : 'var(--gray-100)', color: stats?.pendingTransactions > 0 ? 'var(--warning-600)' : 'var(--gray-500)' }}><Clock size={24} /></div>
          <div className="stat-card-value" style={{ color: stats?.pendingTransactions > 0 ? 'var(--warning-700)' : 'var(--text-primary)' }}>{stats?.pendingTransactions}</div>
          <div className="stat-card-label">รอตรวจสลิปค่าเช่า</div>
        </div>
      </div>

      <div className="grid grid-2 gap-xl" style={{ gap: '2rem' }}>
        {/* Pending Transactions */}
        <div className="card">
          <div className="card-header" style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-light)', background: 'var(--bg-secondary)', fontWeight: 700 }}>
            การโอนเงินล่าสุด (ค่าเช่า)
          </div>
          <div className="table-container">
            <table className="table" style={{ fontSize: '0.875rem' }}>
              <thead>
                <tr>
                  <th>ร้านค้า</th>
                  <th>วันที่</th>
                  <th>สลิป</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {stats?.recentTransactions?.map(tx => (
                  <tr key={tx.id}>
                    <td style={{ fontWeight: 600 }}>{tx.shop_name}</td>
                    <td>{formatDate(tx.created_at)}</td>
                    <td>
                      <button className="btn btn-secondary btn-sm" onClick={() => setSelectedSlip(tx.slip_url)}>
                        ดูสลิป
                      </button>
                    </td>
                    <td>
                      {tx.status === 'pending' ? (
                        <div style={{ display: 'flex', gap: '0.25rem' }}>
                          <button className="btn btn-success btn-sm" onClick={() => handleTransaction(tx.id, 'confirm')}>✓</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleTransaction(tx.id, 'reject')}>✕</button>
                        </div>
                      ) : (
                        <span className={`badge badge-${tx.status === 'confirmed' ? 'success' : 'danger'}`}>
                          {tx.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Support Chats */}
        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <div className="card-header" style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-light)', background: 'var(--bg-secondary)', fontWeight: 700 }}>
            ข้อความติดต่อจากร้านค้า
          </div>
          <div className="table-container">
            <table className="table" style={{ fontSize: '0.875rem' }}>
              <thead>
                <tr>
                  <th>ร้านค้า</th>
                  <th>ข้อความใหม่</th>
                  <th>อัปเดตล่าสุด</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {supportShops?.map(shop => (
                  <tr key={shop.id}>
                    <td style={{ fontWeight: 600 }}>{shop.name}</td>
                    <td>
                      {shop.unread_count > 0 ? (
                        <span className="badge badge-danger">{shop.unread_count} ข้อความใหม่</span>
                      ) : (
                        <span style={{ color: 'var(--text-tertiary)' }}>ไม่มีข้อความใหม่</span>
                      )}
                    </td>
                    <td>{shop.last_message_time ? formatDate(shop.last_message_time) : '-'}</td>
                    <td>
                      <button className="btn btn-primary btn-sm" onClick={() => openChat(shop)}>
                        <MessageCircle size={16} style={{ marginRight: '0.25rem' }} /> ตอบกลับ
                      </button>
                    </td>
                  </tr>
                ))}
                {supportShops?.length === 0 && (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-tertiary)', padding: '2rem' }}>
                      ยังไม่มีข้อความติดต่อ
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Shops Management */}
        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <div className="card-header" style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-light)', background: 'var(--bg-secondary)', fontWeight: 700 }}>
            ร้านค้าทั้งหมด
          </div>
          <div className="table-container">
            <table className="table" style={{ fontSize: '0.875rem' }}>
              <thead>
                <tr>
                  <th>ร้านค้า / ติดต่อ</th>
                  <th>สถานะ / หมดอายุ</th>
                  <th>ออเดอร์/รายได้ (วันนี้)</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {shops?.map(shop => {
                  const isExpired = !isSubscriptionActive(shop.subscription_expire_date);
                  return (
                    <tr key={shop.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{shop.name}</div>
                        <div style={{ color: 'var(--text-tertiary)' }}>{shop.owner_email}</div>
                      </td>
                      <td>
                        <span className={`badge badge-${shop.status === 'active' && !isExpired ? 'success' : 'danger'}`}>
                          {shop.status}
                        </span>
                        <div style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
                          {formatDate(shop.subscription_expire_date)}
                        </div>
                      </td>
                      <td>
                        {shop.today_orders} รายการ<br/>
                        <span style={{ color: 'var(--success-600)' }}>{formatPrice(shop.today_revenue)}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => handleShopAction(shop.id, 'extend')}>
                            +30 วัน
                          </button>
                          {shop.status === 'active' ? (
                            <button className="btn btn-danger btn-sm" onClick={() => handleShopAction(shop.id, 'suspend')}>
                              ระงับ
                            </button>
                          ) : (
                            <button className="btn btn-success btn-sm" onClick={() => handleShopAction(shop.id, 'activate')}>
                              ปลดแบน
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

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
              {selectedSlip.startsWith('stripe:') ? (
                <div style={{ padding: '2rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)' }}>
                  <p style={{ fontWeight: 'bold', fontSize: '1.2rem', marginBottom: '0.5rem' }}>ชำระเงินผ่านระบบ Stripe</p>
                  <p style={{ color: 'var(--text-secondary)', wordBreak: 'break-all' }}>
                    รหัสอ้างอิง: {selectedSlip.replace('stripe:', '')}
                  </p>
                </div>
              ) : (
                <img src={selectedSlip} alt="Slip" style={{ maxHeight: '60vh', margin: '0 auto', borderRadius: 'var(--radius-sm)' }} />
              )}
            </div>
          </div>
        </>
      )}
      {/* Chat Modal */}
      {selectedChatShop && (
        <>
          <div className="modal-backdrop" onClick={() => setSelectedChatShop(null)} style={{ zIndex: 9999 }} />
          <div style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '400px',
            height: '500px',
            backgroundColor: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-xl)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            zIndex: 10000,
            border: '1px solid var(--border-light)'
          }}>
            {/* Header */}
            <div style={{
              padding: '1rem',
              background: 'var(--primary-600)',
              color: 'white',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Store size={20} />
                <span style={{ fontWeight: 600 }}>คุยกับร้าน: {selectedChatShop.name}</span>
              </div>
              <button 
                onClick={() => setSelectedChatShop(null)}
                style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Messages Area */}
            <div style={{
              flex: 1,
              padding: '1rem',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
              background: 'var(--bg-primary)'
            }}>
              {chatMessages.map((msg) => (
                <div key={msg.id} style={{
                  alignSelf: msg.sender === 'admin' ? 'flex-end' : 'flex-start',
                  maxWidth: '80%',
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                  <div style={{
                    background: msg.sender === 'admin' ? 'var(--primary-500)' : 'var(--bg-tertiary)',
                    color: msg.sender === 'admin' ? 'white' : 'var(--text-primary)',
                    padding: '0.5rem 0.75rem',
                    borderRadius: 'var(--radius-md)',
                    borderBottomRightRadius: msg.sender === 'admin' ? '0' : 'var(--radius-md)',
                    borderBottomLeftRadius: msg.sender === 'admin' ? 'var(--radius-md)' : '0',
                    fontSize: '0.9375rem',
                    wordBreak: 'break-word'
                  }}>
                    {msg.message}
                  </div>
                  <span style={{ 
                    fontSize: '0.7rem', 
                    color: 'var(--text-tertiary)', 
                    marginTop: '0.25rem',
                    alignSelf: msg.sender === 'admin' ? 'flex-end' : 'flex-start'
                  }}>
                    {new Date(msg.created_at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
              <div ref={chatMessagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSendChat} style={{
              padding: '0.75rem',
              borderTop: '1px solid var(--border-light)',
              display: 'flex',
              gap: '0.5rem',
              background: 'var(--bg-secondary)'
            }}>
              <input
                type="text"
                value={newChatMessage}
                onChange={(e) => setNewChatMessage(e.target.value)}
                placeholder="พิมพ์ข้อความตอบกลับ..."
                className="form-input"
                style={{ flex: 1, marginBottom: 0 }}
              />
              <button 
                type="submit" 
                className="btn btn-primary btn-icon"
                disabled={!newChatMessage.trim()}
                style={{ borderRadius: 'var(--radius-md)' }}
              >
                <Send size={18} />
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
