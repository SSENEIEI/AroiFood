'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSession } from 'next-auth/react';
import { formatPrice } from '@/lib/utils';
import {
  BarChart3,
  CalendarDays,
  Clock3,
  Crown,
  Lightbulb,
  RefreshCw,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';

const PERIOD_OPTIONS = [
  { value: '7d', label: '7 วัน' },
  { value: '30d', label: '30 วัน' },
  { value: '90d', label: '90 วัน' },
];

function formatPercent(value) {
  const number = Number(value || 0);
  return `${number >= 0 ? '+' : ''}${number.toFixed(1)}%`;
}

function formatDateShort(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
  });
}

function formatMonth(month) {
  const [year, monthNumber] = month.split('-').map(Number);
  return new Date(year, monthNumber - 1, 1).toLocaleDateString('th-TH', {
    month: 'short',
    year: '2-digit',
  });
}

function StatCard({ icon, label, value, change, tone = 'primary' }) {
  const isUp = Number(change || 0) >= 0;
  return (
    <div className="stat-card">
      <div className="stat-card-icon">{icon}</div>
      <div className="stat-card-value">{value}</div>
      <div className="stat-card-label">{label}</div>
      {change !== undefined && (
        <div style={{
          marginTop: '0.75rem',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.25rem',
          color: isUp ? 'var(--success-600)' : 'var(--danger-500)',
          fontSize: '0.8125rem',
          fontWeight: 700,
        }}>
          {isUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {formatPercent(change)} จากช่วงก่อนหน้า
        </div>
      )}
    </div>
  );
}

function BarList({ data, labelKey, valueKey, formatLabel, formatValue, emptyText }) {
  const maxValue = Math.max(...data.map(item => Number(item[valueKey] || 0)), 0);

  if (maxValue === 0) {
    return (
      <div className="empty-state" style={{ padding: '2rem 1rem' }}>
        <div className="empty-state-title">{emptyText}</div>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      {data.map((item) => {
        const value = Number(item[valueKey] || 0);
        const width = Math.max(4, (value / maxValue) * 100);
        const key = item[labelKey];

        return (
          <div key={key} style={{ display: 'grid', gridTemplateColumns: '82px 1fr auto', gap: '0.75rem', alignItems: 'center' }}>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem', whiteSpace: 'nowrap' }}>
              {formatLabel ? formatLabel(key, item) : key}
            </div>
            <div style={{ height: '10px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${width}%`,
                borderRadius: 'var(--radius-full)',
                background: 'linear-gradient(90deg, var(--primary-400), var(--primary-600))',
              }} />
            </div>
            <div style={{ fontWeight: 700, fontSize: '0.8125rem', color: 'var(--text-primary)' }}>
              {formatValue ? formatValue(value, item) : value}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function DashboardReportsPage() {
  const { data: session } = useSession();
  const [period, setPeriod] = useState('30d');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!session?.user?.shopId) return;
    fetchReport();
  }, [session?.user?.shopId, period]);

  async function fetchReport() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/reports/sales?period=${period}`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'โหลดรายงานไม่สำเร็จ');
      setReport(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const bestHourRows = useMemo(() => {
    if (!report?.hourlySales) return [];
    return report.hourlySales
      .filter(row => row.orders > 0)
      .sort((a, b) => b.orders - a.orders)
      .slice(0, 8);
  }, [report]);

  if (loading) {
    return (
      <div className="loading-overlay">
        <div className="spinner" />
        <p>กำลังโหลดรายงาน...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon"><BarChart3 size={48} /></div>
        <div className="empty-state-title">โหลดรายงานไม่สำเร็จ</div>
        <div className="empty-state-text">{error}</div>
        <button className="btn btn-primary" onClick={fetchReport} style={{ marginTop: '1rem' }}>
          <RefreshCw size={16} /> ลองใหม่
        </button>
      </div>
    );
  }

  const summary = report?.summary || {};
  const customers = report?.customers || {};
  const peakHour = report?.peakHour || { hour: 0, orders: 0 };

  return (
    <div className="animate-fadeIn">
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        marginBottom: '1.5rem',
        flexWrap: 'wrap',
      }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>รายงานยอดขาย</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
            ดูเมนูที่ทำเงิน ช่วงเวลาพีค และลูกค้าซื้อซ้ำเพื่อช่วยตัดสินใจ
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {PERIOD_OPTIONS.map(option => (
            <button
              key={option.value}
              type="button"
              className={`btn ${period === option.value ? 'btn-primary' : 'btn-secondary'} btn-sm`}
              onClick={() => setPeriod(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <StatCard
          icon={<ShoppingBag size={24} />}
          label={`ออเดอร์ ${report.period.label}`}
          value={(summary.orders || 0).toLocaleString('th-TH')}
          change={summary.ordersChange}
        />
        <StatCard
          icon={<TrendingUp size={24} />}
          label="ยอดขายรวม"
          value={formatPrice(summary.revenue || 0)}
          change={summary.revenueChange}
        />
        <StatCard
          icon={<BarChart3 size={24} />}
          label="ยอดเฉลี่ยต่อออเดอร์"
          value={formatPrice(summary.averageOrderValue || 0)}
        />
        <StatCard
          icon={<Users size={24} />}
          label="ลูกค้าซื้อซ้ำ"
          value={`${(customers.repeat || 0).toLocaleString('th-TH')} คน`}
        />
      </div>

      <div className="grid grid-2 gap-md" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <div className="card-header">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CalendarDays size={20} /> ยอดขายรายวัน
            </h3>
          </div>
          <div className="card-body">
            <BarList
              data={report.dailySales || []}
              labelKey="date"
              valueKey="revenue"
              formatLabel={formatDateShort}
              formatValue={formatPrice}
              emptyText="ยังไม่มียอดขายในช่วงนี้"
            />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock3 size={20} /> ช่วงเวลาขายดี
            </h3>
          </div>
          <div className="card-body">
            <div style={{
              padding: '1rem',
              background: 'var(--primary-50)',
              color: 'var(--primary-700)',
              borderRadius: 'var(--radius-md)',
              marginBottom: '1rem',
              fontWeight: 700,
            }}>
              ช่วงพีค: {String(peakHour.hour).padStart(2, '0')}:00 - {String((peakHour.hour + 1) % 24).padStart(2, '0')}:00
              <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}> · {peakHour.orders || 0} ออเดอร์</span>
            </div>
            <BarList
              data={bestHourRows}
              labelKey="hour"
              valueKey="orders"
              formatLabel={(hour) => `${String(hour).padStart(2, '0')}:00`}
              formatValue={(value) => `${value} ออเดอร์`}
              emptyText="ยังไม่มีช่วงเวลาที่ขายชัดเจน"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-2 gap-md" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <div className="card-header">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Crown size={20} /> เมนูขายดี
            </h3>
          </div>
          <div className="card-body">
            {report.bestMenus?.length ? (
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                {report.bestMenus.slice(0, 8).map((menu, index) => (
                  <div key={`${menu.menuId}-${menu.menuName}`} style={{
                    display: 'grid',
                    gridTemplateColumns: '32px 1fr auto',
                    gap: '0.75rem',
                    alignItems: 'center',
                    padding: '0.75rem',
                    background: 'var(--bg-secondary)',
                    borderRadius: 'var(--radius-md)',
                  }}>
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: 'var(--radius-full)',
                      background: index === 0 ? 'var(--primary-500)' : 'var(--bg-tertiary)',
                      color: index === 0 ? 'white' : 'var(--text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                    }}>
                      {index + 1}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{menu.menuName}</div>
                      <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                        {menu.quantity.toLocaleString('th-TH')} จาน · {menu.orders.toLocaleString('th-TH')} ออเดอร์
                      </div>
                    </div>
                    <div style={{ fontWeight: 800, color: 'var(--primary-600)' }}>{formatPrice(menu.revenue)}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state" style={{ padding: '2rem 1rem' }}>
                <div className="empty-state-title">ยังไม่มีเมนูขายดี</div>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Users size={20} /> ลูกค้าซื้อซ้ำ
            </h3>
          </div>
          <div className="card-body">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ background: 'var(--bg-secondary)', padding: '0.875rem', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>{customers.identified || 0}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>ลูกค้าที่มีเบอร์</div>
              </div>
              <div style={{ background: 'var(--bg-secondary)', padding: '0.875rem', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>{customers.repeat || 0}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>ซื้อซ้ำ</div>
              </div>
              <div style={{ background: 'var(--bg-secondary)', padding: '0.875rem', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>{Number(customers.repeatRate || 0).toFixed(1)}%</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>อัตราซื้อซ้ำ</div>
              </div>
            </div>

            {customers.topCustomers?.length ? (
              <div style={{ display: 'grid', gap: '0.625rem' }}>
                {customers.topCustomers.map(customer => (
                  <div key={customer.phone} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', fontSize: '0.875rem' }}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{customer.name}</div>
                      <div style={{ color: 'var(--text-tertiary)' }}>{customer.phone}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700 }}>{customer.orders} ครั้ง</div>
                      <div style={{ color: 'var(--primary-600)' }}>{formatPrice(customer.revenue)}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                ยังไม่มีลูกค้าที่ซื้อซ้ำในช่วงนี้
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-2 gap-md" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <div className="card-header">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Lightbulb size={20} /> เมนูที่ควรดัน
            </h3>
          </div>
          <div className="card-body">
            {report.recommendations?.pushMenus?.length ? (
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                {report.recommendations.pushMenus.map(menu => (
                  <div key={`push-${menu.menu_id}-${menu.menu_name}`} style={{ padding: '0.875rem', borderRadius: 'var(--radius-md)', background: 'var(--success-50)', border: '1px solid var(--success-100)' }}>
                    <div style={{ fontWeight: 800, color: 'var(--success-700)' }}>{menu.menu_name}</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>{menu.reason}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>ยังไม่มีข้อมูลพอให้แนะนำเมนูที่ควรดัน</div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingDown size={20} /> เมนูที่ควรปรับ
            </h3>
          </div>
          <div className="card-body">
            {report.recommendations?.improveMenus?.length ? (
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                {report.recommendations.improveMenus.map(menu => (
                  <div key={`improve-${menu.id}`} style={{ padding: '0.875rem', borderRadius: 'var(--radius-md)', background: 'var(--warning-50)', border: '1px solid var(--warning-100)' }}>
                    <div style={{ fontWeight: 800, color: 'var(--warning-700)' }}>{menu.name}</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>{menu.reason}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>ไม่มีเมนูที่น่ากังวลในช่วงนี้</div>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BarChart3 size={20} /> ยอดขายรายเดือน
          </h3>
        </div>
        <div className="card-body">
          <BarList
            data={report.monthlySales || []}
            labelKey="month"
            valueKey="revenue"
            formatLabel={formatMonth}
            formatValue={formatPrice}
            emptyText="ยังไม่มียอดขายรายเดือน"
          />
        </div>
      </div>
    </div>
  );
}
