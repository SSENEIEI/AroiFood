import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { query } from './db.js';

/**
 * NextAuth.js Configuration
 */
export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('กรุณากรอก Email และ Password');
        }

        const email = credentials.email.trim().toLowerCase();

        // ค้นหา user จาก database
        const users = await query(
          'SELECT u.*, s.name as shop_name, s.slug as shop_slug FROM users u LEFT JOIN shops s ON u.shop_id = s.id WHERE u.email = ?',
          [email]
        );

        const user = users[0];

        if (!user) {
          throw new Error('ไม่พบบัญชีผู้ใช้นี้');
        }

        if (!user.is_active) {
          throw new Error('บัญชีถูกระงับการใช้งาน');
        }

        // ตรวจสอบ password
        const isValid = await bcrypt.compare(credentials.password, user.password);

        if (!isValid) {
          throw new Error('รหัสผ่านไม่ถูกต้อง');
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          shopId: user.shop_id,
          shopName: user.shop_name,
          shopSlug: user.shop_slug,
        };
      },
    }),
  ],
  callbacks: {
    async redirect({ url, baseUrl }) {
      if (url.startsWith('/')) return `${baseUrl}${url}`;

      try {
        const parsedUrl = new URL(url);
        if (parsedUrl.origin === baseUrl) return url;
      } catch {}

      return baseUrl;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.shopId = user.shopId;
        token.shopName = user.shopName;
        token.shopSlug = user.shopSlug;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.shopId = token.shopId;
        session.user.shopName = token.shopName;
        session.user.shopSlug = token.shopSlug;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 วัน
  },
  secret: process.env.NEXTAUTH_SECRET,
};
