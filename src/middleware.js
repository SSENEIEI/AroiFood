import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

/**
 * Middleware: Route Protection
 * - /dashboard/* → ต้อง login เป็น owner/staff
 * - /admin/* → ต้อง login เป็น admin
 * - /q/* → Public (ลูกค้า)
 */
export async function middleware(request) {
  const { pathname } = request.nextUrl;

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if ((pathname === '/login' || pathname === '/register') && token) {
    if (pathname === '/register' && token.role !== 'admin' && !token.shopId) {
      return NextResponse.next();
    }

    const destination = token.role === 'admin' ? '/admin' : token.shopId ? '/dashboard' : '/register';
    return NextResponse.redirect(new URL(destination, request.url));
  }

  // Public routes — ไม่ต้อง auth
  if (
    pathname.startsWith('/q/') ||
    pathname.startsWith('/api/auth') ||
    pathname.startsWith('/api/debug-session') ||
    pathname.startsWith('/api/uploads') ||
    pathname.startsWith('/api/menus') ||
    (pathname === '/api/orders/stream' && request.nextUrl.searchParams.has('orderId') && !request.nextUrl.searchParams.has('shopId')) ||
    pathname.startsWith('/api/orders') && request.method === 'POST' ||
    pathname.startsWith('/api/qr') ||
    pathname.startsWith('/api/shops') && request.method === 'POST' ||
    pathname === '/' ||
    pathname === '/login' ||
    pathname === '/register' ||
    pathname === '/forgot-password' ||
    pathname === '/reset-password' ||
    pathname.startsWith('/blog') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/uploads') ||
    pathname === '/favicon.ico' ||
    pathname === '/Logo.png' ||
    pathname === '/mockup.png'
  ) {
    return NextResponse.next();
  }

  // ไม่มี token → redirect ไป login
  if (!token) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', `${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(loginUrl);
  }

  // Admin routes — ต้องเป็น admin
  if (pathname.startsWith('/admin')) {
    if (token.role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  // Dashboard routes — ต้องเป็น owner หรือ staff
  if (pathname.startsWith('/dashboard')) {
    if (token.role === 'admin') {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
    if (!token.shopId) {
      return NextResponse.redirect(new URL('/register', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|Logo.png|mockup.png|uploads).*)',
  ],
};
