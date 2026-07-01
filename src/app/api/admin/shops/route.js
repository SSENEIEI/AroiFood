export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query } from '@/lib/db';

/**
 * GET /api/admin/shops — รายการร้านค้าทั้งหมด
 */
export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์เข้าถึง' }, { status: 403 });
    }

    const shops = await query(
      `SELECT s.*, u.name as owner_name, u.email as owner_email,
              (SELECT COUNT(*) FROM orders WHERE shop_id = s.id AND order_date = CURDATE()) as today_orders,
              (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE shop_id = s.id AND order_date = CURDATE() AND status IN ('preparing', 'ready', 'completed')) as today_revenue
       FROM shops s 
       LEFT JOIN users u ON s.owner_id = u.id 
       ORDER BY s.created_at DESC`
    );

    return NextResponse.json({ data: shops });
  } catch (error) {
    console.error('Admin get shops error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

/**
 * PUT /api/admin/shops — อัปเดตสถานะร้านค้า (suspend/activate/extend)
 */
export async function PUT(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์เข้าถึง' }, { status: 403 });
    }

    const body = await request.json();
    const { shopId, action } = body;

    if (!shopId || !action) {
      return NextResponse.json({ error: 'ต้องระบุ shopId และ action' }, { status: 400 });
    }

    switch (action) {
      case 'suspend':
        await query('UPDATE shops SET status = ? WHERE id = ?', ['suspended', shopId]);
        break;
      case 'activate':
        await query('UPDATE shops SET status = ? WHERE id = ?', ['active', shopId]);
        break;
      case 'extend':
        await query(
          `UPDATE shops SET subscription_expire_date = DATE_ADD(
            GREATEST(COALESCE(subscription_expire_date, CURDATE()), CURDATE()), 
            INTERVAL 30 DAY
          ), status = 'active' WHERE id = ?`,
          [shopId]
        );
        break;
      default:
        return NextResponse.json({ error: 'Action ไม่ถูกต้อง' }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: `ดำเนินการ ${action} สำเร็จ` });
  } catch (error) {
    console.error('Admin update shop error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
