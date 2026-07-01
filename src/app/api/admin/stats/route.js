export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, queryOne } from '@/lib/db';

/**
 * GET /api/admin/stats — สถิติภาพรวมระบบ
 */
export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์เข้าถึง' }, { status: 403 });
    }

    const totalShops = await queryOne('SELECT COUNT(*) as count FROM shops');
    const activeShops = await queryOne("SELECT COUNT(*) as count FROM shops WHERE status = 'active'");
    const expiredShops = await queryOne(
      "SELECT COUNT(*) as count FROM shops WHERE subscription_expire_date < CURDATE()"
    );

    const totalOrders = await queryOne('SELECT COUNT(*) as count FROM orders WHERE order_date = CURDATE()');
    const totalRevenue = await queryOne(
      "SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE status = 'confirmed'"
    );
    const pendingTransactions = await queryOne(
      "SELECT COUNT(*) as count FROM transactions WHERE status = 'pending'"
    );

    // Recent transactions
    const recentTransactions = await query(
      `SELECT t.*, s.name as shop_name 
       FROM transactions t 
       LEFT JOIN shops s ON t.shop_id = s.id 
       ORDER BY t.created_at DESC LIMIT 20`
    );

    return NextResponse.json({
      data: {
        totalShops: totalShops.count,
        activeShops: activeShops.count,
        expiredShops: expiredShops.count,
        todayOrders: totalOrders.count,
        totalRevenue: totalRevenue.total,
        pendingTransactions: pendingTransactions.count,
        recentTransactions,
      },
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
