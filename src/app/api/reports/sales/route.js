export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, queryOne } from '@/lib/db';

const PERIODS = {
  '7d': { days: 7, label: '7 วันล่าสุด' },
  '30d': { days: 30, label: '30 วันล่าสุด' },
  '90d': { days: 90, label: '90 วันล่าสุด' },
};

const REVENUE_STATUSES = ['preparing', 'ready', 'completed'];
const ORDER_STATUSES = ['pending_confirm', 'preparing', 'ready', 'completed'];

function placeholders(values) {
  return values.map(() => '?').join(',');
}

function toDateKey(date) {
  return date.toISOString().slice(0, 10);
}

function normalizeDateKey(value) {
  if (value instanceof Date) return toDateKey(value);
  return String(value).slice(0, 10);
}

function fillDailyRows(rows, days) {
  const byDate = new Map(rows.map(row => [
    normalizeDateKey(row.date),
    {
      date: normalizeDateKey(row.date),
      orders: Number(row.orders || 0),
      revenue: Number(row.revenue || 0),
    },
  ]));

  const result = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(now);
    date.setDate(now.getDate() - i);
    const key = toDateKey(date);
    result.push(byDate.get(key) || { date: key, orders: 0, revenue: 0 });
  }

  return result;
}

function fillHourlyRows(rows) {
  const byHour = new Map(rows.map(row => [
    Number(row.hour),
    {
      hour: Number(row.hour),
      orders: Number(row.orders || 0),
      revenue: Number(row.revenue || 0),
    },
  ]));

  return Array.from({ length: 24 }, (_, hour) => (
    byHour.get(hour) || { hour, orders: 0, revenue: 0 }
  ));
}

function percentChange(current, previous) {
  const now = Number(current || 0);
  const before = Number(previous || 0);
  if (before === 0) return now > 0 ? 100 : 0;
  return ((now - before) / before) * 100;
}

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const periodKey = PERIODS[searchParams.get('period')] ? searchParams.get('period') : '30d';
    const { days, label } = PERIODS[periodKey];
    const shopId = searchParams.get('shopId') || session.user.shopId;

    if (!shopId) {
      return NextResponse.json({ error: 'ไม่พบร้านค้า' }, { status: 400 });
    }

    if (session.user.role !== 'admin' && String(session.user.shopId) !== String(shopId)) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์ดูรายงานร้านนี้' }, { status: 403 });
    }

    const revenueStatusSql = placeholders(REVENUE_STATUSES);
    const orderStatusSql = placeholders(ORDER_STATUSES);

    const summary = await queryOne(
      `SELECT
         COUNT(*) as orders,
         COALESCE(SUM(total_amount), 0) as revenue,
         COALESCE(AVG(total_amount), 0) as average_order_value
       FROM orders
       WHERE shop_id = ?
         AND status IN (${revenueStatusSql})
         AND order_date >= DATE_SUB(CURDATE(), INTERVAL ${days - 1} DAY)`,
      [shopId, ...REVENUE_STATUSES]
    );

    const previousSummary = await queryOne(
      `SELECT
         COUNT(*) as orders,
         COALESCE(SUM(total_amount), 0) as revenue,
         COALESCE(AVG(total_amount), 0) as average_order_value
       FROM orders
       WHERE shop_id = ?
         AND status IN (${revenueStatusSql})
         AND order_date BETWEEN DATE_SUB(CURDATE(), INTERVAL ${days * 2 - 1} DAY)
                            AND DATE_SUB(CURDATE(), INTERVAL ${days} DAY)`,
      [shopId, ...REVENUE_STATUSES]
    );

    const dailyRows = await query(
      `SELECT
         order_date as date,
         COUNT(*) as orders,
         COALESCE(SUM(total_amount), 0) as revenue
       FROM orders
       WHERE shop_id = ?
         AND status IN (${revenueStatusSql})
         AND order_date >= DATE_SUB(CURDATE(), INTERVAL ${days - 1} DAY)
       GROUP BY order_date
       ORDER BY order_date ASC`,
      [shopId, ...REVENUE_STATUSES]
    );

    const monthlyRows = await query(
      `SELECT
         DATE_FORMAT(order_date, '%Y-%m') as month,
         COUNT(*) as orders,
         COALESCE(SUM(total_amount), 0) as revenue
       FROM orders
       WHERE shop_id = ?
         AND status IN (${revenueStatusSql})
         AND order_date >= DATE_SUB(CURDATE(), INTERVAL 5 MONTH)
       GROUP BY DATE_FORMAT(order_date, '%Y-%m')
       ORDER BY month ASC`,
      [shopId, ...REVENUE_STATUSES]
    );

    const hourlyRows = await query(
      `SELECT
         HOUR(created_at) as hour,
         COUNT(*) as orders,
         COALESCE(SUM(total_amount), 0) as revenue
       FROM orders
       WHERE shop_id = ?
         AND status IN (${revenueStatusSql})
         AND order_date >= DATE_SUB(CURDATE(), INTERVAL ${days - 1} DAY)
       GROUP BY HOUR(created_at)
       ORDER BY hour ASC`,
      [shopId, ...REVENUE_STATUSES]
    );

    const bestMenus = await query(
      `SELECT
         COALESCE(oi.menu_id, 0) as menu_id,
         oi.menu_name,
         SUM(oi.quantity) as quantity,
         COUNT(DISTINCT o.id) as orders,
         COALESCE(SUM(oi.quantity * oi.unit_price), 0) as revenue
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE o.shop_id = ?
         AND o.status IN (${revenueStatusSql})
         AND o.order_date >= DATE_SUB(CURDATE(), INTERVAL ${days - 1} DAY)
       GROUP BY COALESCE(oi.menu_id, 0), oi.menu_name
       ORDER BY quantity DESC, revenue DESC
       LIMIT 10`,
      [shopId, ...REVENUE_STATUSES]
    );

    const menuRecommendations = await query(
      `SELECT
         m.id,
         m.name,
         m.price,
         m.is_recommended,
         m.is_available,
         COALESCE(s.quantity, 0) as quantity,
         COALESCE(s.orders, 0) as orders,
         COALESCE(s.revenue, 0) as revenue
       FROM menus m
       LEFT JOIN (
         SELECT
           oi.menu_id,
           SUM(oi.quantity) as quantity,
           COUNT(DISTINCT o.id) as orders,
           COALESCE(SUM(oi.quantity * oi.unit_price), 0) as revenue
         FROM order_items oi
         JOIN orders o ON o.id = oi.order_id
         WHERE o.shop_id = ?
           AND o.status IN (${revenueStatusSql})
           AND o.order_date >= DATE_SUB(CURDATE(), INTERVAL ${days - 1} DAY)
         GROUP BY oi.menu_id
       ) s ON s.menu_id = m.id
       WHERE m.shop_id = ? AND m.is_available = true
       ORDER BY quantity ASC, revenue ASC, m.created_at ASC`,
      [shopId, ...REVENUE_STATUSES, shopId]
    );

    const repeatCustomers = await queryOne(
      `SELECT
         COUNT(*) as identified_customers,
         SUM(CASE WHEN orders_count >= 2 THEN 1 ELSE 0 END) as repeat_customers,
         COALESCE(SUM(CASE WHEN orders_count >= 2 THEN total_revenue ELSE 0 END), 0) as repeat_revenue
       FROM (
         SELECT
           customer_phone,
           COUNT(*) as orders_count,
           COALESCE(SUM(total_amount), 0) as total_revenue
         FROM orders
         WHERE shop_id = ?
           AND status IN (${orderStatusSql})
           AND order_date >= DATE_SUB(CURDATE(), INTERVAL ${days - 1} DAY)
           AND customer_phone IS NOT NULL
           AND customer_phone <> ''
         GROUP BY customer_phone
       ) customers`,
      [shopId, ...ORDER_STATUSES]
    );

    const topCustomers = await query(
      `SELECT
         customer_name,
         customer_phone,
         COUNT(*) as orders,
         COALESCE(SUM(total_amount), 0) as revenue
       FROM orders
       WHERE shop_id = ?
         AND status IN (${orderStatusSql})
         AND order_date >= DATE_SUB(CURDATE(), INTERVAL ${days - 1} DAY)
         AND customer_phone IS NOT NULL
         AND customer_phone <> ''
       GROUP BY customer_phone, customer_name
       HAVING COUNT(*) >= 2
       ORDER BY orders DESC, revenue DESC
       LIMIT 5`,
      [shopId, ...ORDER_STATUSES]
    );

    const dailySales = fillDailyRows(dailyRows, days);
    const hourlySales = fillHourlyRows(hourlyRows);
    const peakHour = hourlySales.reduce((best, row) => row.orders > best.orders ? row : best, hourlySales[0]);
    const totalCustomers = Number(repeatCustomers?.identified_customers || 0);
    const repeatCount = Number(repeatCustomers?.repeat_customers || 0);

    const pushMenus = bestMenus.slice(0, 3).map(menu => ({
      ...menu,
      reason: `ขายได้ ${Number(menu.quantity || 0).toLocaleString('th-TH')} จานใน${label}`,
    }));

    const improveMenus = menuRecommendations
      .filter(menu => Number(menu.quantity || 0) === 0)
      .slice(0, 5)
      .map(menu => ({
        ...menu,
        reason: `ยังไม่มียอดขายใน${label} ลองเปลี่ยนรูป ราคา หรือซ่อนชั่วคราว`,
      }));

    return NextResponse.json({
      data: {
        period: { key: periodKey, days, label },
        summary: {
          orders: Number(summary?.orders || 0),
          revenue: Number(summary?.revenue || 0),
          averageOrderValue: Number(summary?.average_order_value || 0),
          revenueChange: percentChange(summary?.revenue, previousSummary?.revenue),
          ordersChange: percentChange(summary?.orders, previousSummary?.orders),
        },
        dailySales,
        monthlySales: monthlyRows.map(row => ({
          month: row.month,
          orders: Number(row.orders || 0),
          revenue: Number(row.revenue || 0),
        })),
        hourlySales,
        peakHour,
        bestMenus: bestMenus.map(menu => ({
          menuId: Number(menu.menu_id || 0),
          menuName: menu.menu_name,
          quantity: Number(menu.quantity || 0),
          orders: Number(menu.orders || 0),
          revenue: Number(menu.revenue || 0),
        })),
        customers: {
          identified: totalCustomers,
          repeat: repeatCount,
          repeatRate: totalCustomers > 0 ? (repeatCount / totalCustomers) * 100 : 0,
          repeatRevenue: Number(repeatCustomers?.repeat_revenue || 0),
          topCustomers: topCustomers.map(customer => ({
            name: customer.customer_name || 'ไม่ระบุชื่อ',
            phone: customer.customer_phone,
            orders: Number(customer.orders || 0),
            revenue: Number(customer.revenue || 0),
          })),
        },
        recommendations: {
          pushMenus,
          improveMenus,
        },
      },
    });
  } catch (error) {
    console.error('Sales report error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการโหลดรายงาน' }, { status: 500 });
  }
}
