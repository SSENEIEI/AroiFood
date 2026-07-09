export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query } from '@/lib/db';

/**
 * PUT /api/admin/transactions — ยืนยัน/ปฏิเสธ transaction (ค่าเช่า)
 */
export async function PUT(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์เข้าถึง' }, { status: 403 });
    }

    const body = await request.json();
    const { transactionId, action } = body;

    if (!transactionId || !['confirm', 'reject'].includes(action)) {
      return NextResponse.json({ error: 'ข้อมูลไม่ถูกต้อง' }, { status: 400 });
    }

    if (action === 'confirm') {
      // อัปเดต transaction
      await query(
        "UPDATE transactions SET status = 'confirmed', confirmed_by = ?, confirmed_at = NOW() WHERE id = ?",
        [session.user.id, transactionId]
      );

      // ดึง shop_id และจำนวนวันจาก transaction
      const txRows = await query(
        'SELECT shop_id, period_start, period_end FROM transactions WHERE id = ?',
        [transactionId]
      );
      if (txRows.length > 0) {
        // คำนวณจำนวนวันจาก period_start/period_end ถ้ามี ไม่งั้น fallback เป็น 30 วัน
        let days = 30;
        if (txRows[0].period_start && txRows[0].period_end) {
          const start = new Date(txRows[0].period_start);
          const end = new Date(txRows[0].period_end);
          const diffMs = end.getTime() - start.getTime();
          const calculatedDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
          if (calculatedDays > 0) {
            days = calculatedDays;
          }
        }

        // บวก subscription ตามจำนวนวันที่ถูกต้อง
        await query(
          `UPDATE shops SET 
            subscription_expire_date = DATE_ADD(
              GREATEST(COALESCE(subscription_expire_date, CURDATE()), CURDATE()), 
              INTERVAL ? DAY
            ),
            status = 'active'
           WHERE id = ?`,
          [days, txRows[0].shop_id]
        );
      }
    } else {
      await query(
        "UPDATE transactions SET status = 'rejected', confirmed_by = ?, confirmed_at = NOW() WHERE id = ?",
        [session.user.id, transactionId]
      );
    }

    return NextResponse.json({
      success: true,
      message: action === 'confirm' ? 'ยืนยันการชำระเงินสำเร็จ' : 'ปฏิเสธการชำระเงิน',
    });
  } catch (error) {
    console.error('Admin transaction error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
