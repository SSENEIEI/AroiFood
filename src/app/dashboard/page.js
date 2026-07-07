'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { formatPrice, formatDate, isSubscriptionActive } from '@/lib/utils';
import { Package, Clock, CookingPot, CircleDollarSign, CheckCircle, AlertTriangle } from 'lucide-react';

export default function DashboardOverviewPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user?.shopId) {
      fetchStats();
    }
  }, [session]);

  async function fetchStats() {
    try {
      const [ordersRes, shopRes] = await Promise.all([
        fetch(`/api/orders?shopId=${session.user.shopId}`, { cache: 'no-store' }),
        fetch(`/api/shops/${session.user.shopId}`, { cache: 'no-store' }),
      ]);

      const ordersData = await ordersRes.json();
      const shopData = await shopRes.json();

      const orders = ordersData.data || [];
      const shop = shopData.data || {};

      const todayOrders = orders.length;
      const pendingOrders = orders.filter(o => o.status === 'pending_confirm').length;
      const preparingOrders = orders.filter(o => o.status === 'preparing').length;
      const completedOrders = orders.filter(o => ['completed', 'ready'].includes(o.status)).length;
      const todayRevenue = orders
        .filter(o => ['preparing', 'ready', 'completed'].includes(o.status))
        .reduce((sum, o) => sum + (o.total_amount || 0), 0);

      setStats({
        todayOrders,
        pendingOrders,
        preparingOrders,
        completedOrders,
        todayRevenue,
        subscriptionExpire: shop.subscription_expire_date,
        shopStatus: shop.status,
      });
    } catch (err) {
      console.error('Fetch stats error:', err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="loading-overlay">
        <div className="spinner" />
        <p>กำลังโหลด...</p>
      </div>
    );
  }

  const subActive = isSubscriptionActive(stats?.subscriptionExpire);

  return (
    <div className="animate-fadeIn">
      {/* Subscription Warning */}
      {!subActive && (
        <div style={{
          padding: '1rem',
          background: 'var(--warning-50)',
          border: '1px solid var(--warning-500)',
          borderRadius: 'var(--radius-md)',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
        }}>
          <div style={{ color: 'var(--warning-500)' }}><AlertTriangle size={24} /></div>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--warning-600)' }}>Subscription หมดอายุ</div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              กรุณาต่ออายุเพื่อให้ลูกค้าสั่งอาหารได้
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-icon"><Package size={24} /></div>
          <div className="stat-card-value">{stats?.todayOrders || 0}</div>
          <div className="stat-card-label">ออเดอร์วันนี้</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon"><Clock size={24} /></div>
          <div className="stat-card-value">{stats?.pendingOrders || 0}</div>
          <div className="stat-card-label">รอยืนยัน</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon"><CookingPot size={24} /></div>
          <div className="stat-card-value">{stats?.preparingOrders || 0}</div>
          <div className="stat-card-label">กำลังทำ</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon"><CircleDollarSign size={24} /></div>
          <div className="stat-card-value">{formatPrice(stats?.todayRevenue || 0)}</div>
          <div className="stat-card-label">ยอดขายวันนี้</div>
        </div>
      </div>

      {/* Subscription Status */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div className="card-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h4>สถานะ Subscription</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                {stats?.subscriptionExpire
                  ? `หมดอายุ: ${formatDate(stats.subscriptionExpire)}`
                  : 'ไม่มีข้อมูล'
                }
              </p>
            </div>
            <span className={`badge ${subActive ? 'badge-success' : 'badge-warning'}`} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              {subActive ? <><CheckCircle size={14} /> ใช้งานได้</> : <><AlertTriangle size={14} /> หมดอายุ</>}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
