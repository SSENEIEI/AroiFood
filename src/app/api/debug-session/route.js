import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  return NextResponse.json({
    token: token ? { id: token.id, email: token.email, role: token.role } : null,
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
    NODE_ENV: process.env.NODE_ENV,
    hasSecret: !!process.env.NEXTAUTH_SECRET,
    cookies: Object.fromEntries(
      [...request.cookies.getAll()].map(c => [c.name, c.value.substring(0, 20) + '...'])
    ),
  });
}
