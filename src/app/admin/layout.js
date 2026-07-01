'use client';

import { useSession, signOut } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import AuthProvider from '@/components/AuthProvider';
import { LayoutDashboard, Shield, LogOut } from 'lucide-react';

function AdminLayoutInner({ children }) {
  const { data: session } = useSession();
  const pathname = usePathname();

  const links = [
    { href: '/admin', label: 'ภาพรวมระบบ', icon: <LayoutDashboard size={20} /> },
    // ในอนาคตสามารถแยก page ย่อยได้ แต่สำหรับ MVP ใช้หน้าเดียวไปก่อน
  ];

  if (!session || session.user.role !== 'admin') {
    return null; // Middleware จะ redirect ไปอยู่แล้ว
  }

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar open" style={{ background: '#1e293b', color: 'white' }}>
        <div className="sidebar-header" style={{ borderBottomColor: '#334155' }}>
          <Link href="/admin" className="navbar-brand" style={{ color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Shield size={24} /> <span>Admin Panel</span>
          </Link>
        </div>

        <nav className="sidebar-nav" style={{ marginTop: '1rem' }}>
          {links.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className={`sidebar-link ${pathname === link.href ? 'active' : ''}`}
              style={pathname === link.href ? { background: '#334155', color: 'white' } : { color: '#94a3b8' }}
            >
              <span className="icon">{link.icon}</span>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer" style={{ borderTopColor: '#334155' }}>
          <button
            className="btn btn-ghost btn-sm btn-full"
            style={{ color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
            onClick={() => signOut({ callbackUrl: '/login' })}
          >
            <LogOut size={16} /> ออกจากระบบ
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-content" style={{ background: '#f8fafc' }}>
        <h2 style={{ marginBottom: '1.5rem', color: '#0f172a' }}>Admin Dashboard</h2>
        {children}
      </main>
    </div>
  );
}

export default function AdminLayout({ children }) {
  return (
    <AuthProvider>
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </AuthProvider>
  );
}
