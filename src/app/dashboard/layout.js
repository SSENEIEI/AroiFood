'use client';

import { useSession, signOut } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import AuthProvider from '@/components/AuthProvider';

function DashboardLayoutInner({ children }) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const links = [
    { href: '/dashboard', label: 'ภาพรวม', icon: '📊' },
    { href: '/dashboard/orders', label: 'จัดการออเดอร์', icon: '📋' },
    { href: '/dashboard/menu', label: 'จัดการเมนู', icon: '🍽️' },
    { href: '/dashboard/settings', label: 'ตั้งค่าร้าน', icon: '⚙️' },
    { href: '/dashboard/subscription', label: 'สมาชิก', icon: '💳' },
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
          <Link href="/" className="navbar-brand" style={{ fontSize: '1.125rem' }}>
            🍜 <span>AroiFood</span>
          </Link>
        </div>

        {session?.user && (
          <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-light)' }}>
            <div className="sidebar-shop-name">{session.user.shopName || 'ร้านค้า'}</div>
            <div className="sidebar-shop-role">👤 {session.user.name}</div>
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
            onClick={() => signOut({ callbackUrl: '/login' })}
          >
            🚪 ออกจากระบบ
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
            onClick={() => setSidebarOpen(true)}
          >
            ☰
          </button>
          <h2 style={{ fontSize: '1.25rem', flex: 1 }}>
            {links.find(l => l.href === pathname)?.label || 'Dashboard'}
          </h2>
        </div>

        {children}
      </main>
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
