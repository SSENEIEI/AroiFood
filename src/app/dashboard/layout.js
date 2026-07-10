'use client';

import { useSession, signOut } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import AuthProvider from '@/components/AuthProvider';
import { LayoutDashboard, ClipboardList, Utensils, Settings, CreditCard, User, LogOut, Menu, Table2, BarChart3 } from 'lucide-react';
import ChatWidget from '@/components/ChatWidget';

function DashboardLayoutInner({ children }) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [shopName, setShopName] = useState('');

  useEffect(() => {
    if (!session?.user?.shopId) return;

    let cancelled = false;

    async function fetchShopName() {
      try {
        const res = await fetch(`/api/shops/${session.user.shopId}`, { cache: 'no-store' });
        const data = await res.json();

        if (!cancelled && data.data?.name) {
          setShopName(data.data.name);
        }
      } catch (err) {
        if (!cancelled) setShopName(session.user.shopName || '');
      }
    }

    function handleShopUpdated(event) {
      if (event.detail?.name) {
        setShopName(event.detail.name);
      } else {
        fetchShopName();
      }
    }

    fetchShopName();
    window.addEventListener('shop-updated', handleShopUpdated);

    return () => {
      cancelled = true;
      window.removeEventListener('shop-updated', handleShopUpdated);
    };
  }, [session?.user?.shopId, session?.user?.shopName]);

  const links = [
    { href: '/dashboard', label: 'ภาพรวม', icon: <LayoutDashboard size={20} /> },
    { href: '/dashboard/orders', label: 'จัดการออเดอร์', icon: <ClipboardList size={20} /> },
    { href: '/dashboard/reports', label: 'รายงาน', icon: <BarChart3 size={20} /> },
    { href: '/dashboard/menu', label: 'จัดการเมนู', icon: <Utensils size={20} /> },
    { href: '/dashboard/tables', label: 'จัดการโต๊ะ', icon: <Table2 size={20} /> },
    { href: '/dashboard/settings', label: 'ตั้งค่าร้าน', icon: <Settings size={20} /> },
    { href: '/dashboard/subscription', label: 'สมาชิก', icon: <CreditCard size={20} /> },
  ];

  return (
    <div className="dashboard-layout">
      {/* Sidebar Overlay (Mobile) */}
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <Link href="/" className="navbar-brand" style={{ fontSize: '1.125rem', display: 'flex', alignItems: 'center' }}>
            <img src="/Logo.png" alt="AroiFood Logo" style={{ height: '60px', width: 'auto' }} />
          </Link>
        </div>

        {session?.user && (
          <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-light)' }}>
            <div className="sidebar-shop-name">{shopName || session.user.shopName || 'ร้านค้า'}</div>
            <div className="sidebar-shop-role" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <User size={14} /> {session.user.name}
            </div>
          </div>
        )}

        <nav className="sidebar-nav">
          {links.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className={`sidebar-link ${pathname === link.href ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="icon">{link.icon}</span>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            className="btn btn-ghost btn-sm btn-full"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
            onClick={() => signOut({ callbackUrl: '/login' })}
          >
            <LogOut size={16} /> ออกจากระบบ
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-content">
        {/* Mobile Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.5rem',
        }}>
          <button
            className="mobile-menu-btn"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>
          <h2 style={{ fontSize: '1.25rem', flex: 1 }}>
            {links.find(l => l.href === pathname)?.label || 'Dashboard'}
          </h2>
        </div>

        {children}
      </main>
      <ChatWidget />
    </div>
  );
}

export default function DashboardLayout({ children }) {
  return (
    <AuthProvider>
      <DashboardLayoutInner>{children}</DashboardLayoutInner>
    </AuthProvider>
  );
}
