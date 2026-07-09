export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, transaction } from '@/lib/db';

/**
 * GET /api/tables?shopId=xxx — ดึงรายการโต๊ะทั้งหมดของร้าน
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const shopId = searchParams.get('shopId');

    if (!shopId) {
      return NextResponse.json({ error: 'ต้องระบุ shopId' }, { status: 400 });
    }

    const tables = await query(
      'SELECT * FROM shop_tables WHERE shop_id = ? ORDER BY table_number ASC',
      [shopId]
    );

    return NextResponse.json({ data: tables });
  } catch (error) {
    console.error('Get tables error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

/**
 * POST /api/tables — เพิ่มโต๊ะใหม่ (batch)
 * Body: { shopId, count } หรือ { shopId, tables: [{ tableNumber, tableName }] }
 */
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const body = await request.json();
    const { shopId, count, tables } = body;

    if (!shopId) {
      return NextResponse.json({ error: 'ต้องระบุ shopId' }, { status: 400 });
    }

    // ตรวจสอบสิทธิ์
    if (session.user.role !== 'admin' && String(session.user.shopId) !== String(shopId)) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์จัดการโต๊ะร้านนี้' }, { status: 403 });
    }

    // ดึงหมายเลขโต๊ะสูงสุดปัจจุบัน
    const [maxResult] = await query(
      'SELECT COALESCE(MAX(table_number), 0) as max_num FROM shop_tables WHERE shop_id = ?',
      [shopId]
    );
    let nextNumber = maxResult.max_num + 1;

    const result = await transaction(async (conn) => {
      const insertedTables = [];

      if (count && count > 0) {
        // Batch: เพิ่มโต๊ะจำนวน count โต๊ะ
        const batchCount = Math.min(count, 50); // จำกัดไม่เกิน 50 โต๊ะต่อครั้ง
        for (let i = 0; i < batchCount; i++) {
          const num = nextNumber + i;
          const [result] = await conn.execute(
            'INSERT INTO shop_tables (shop_id, table_number, table_name) VALUES (?, ?, ?)',
            [shopId, num, `โต๊ะ ${num}`]
          );
          insertedTables.push({ id: result.insertId, table_number: num, table_name: `โต๊ะ ${num}` });
        }
      } else if (tables && tables.length > 0) {
        // Custom: เพิ่มโต๊ะด้วยข้อมูลกำหนดเอง
        for (const t of tables) {
          const num = t.tableNumber || nextNumber++;
          const name = t.tableName || `โต๊ะ ${num}`;
          const [result] = await conn.execute(
            'INSERT INTO shop_tables (shop_id, table_number, table_name) VALUES (?, ?, ?)',
            [shopId, num, name]
          );
          insertedTables.push({ id: result.insertId, table_number: num, table_name: name });
        }
      }

      return insertedTables;
    });

    return NextResponse.json({
      success: true,
      message: `เพิ่ม ${result.length} โต๊ะสำเร็จ`,
      data: result,
    }, { status: 201 });
  } catch (error) {
    console.error('Create tables error:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'หมายเลขโต๊ะซ้ำ' }, { status: 400 });
    }
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการเพิ่มโต๊ะ' }, { status: 500 });
  }
}

/**
 * PUT /api/tables — อัปเดตโต๊ะ
 * Body: { tableId, tableName?, isActive? }
 */
export async function PUT(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const body = await request.json();
    const { tableId, tableName, isActive } = body;

    if (!tableId) {
      return NextResponse.json({ error: 'ต้องระบุ tableId' }, { status: 400 });
    }

    // ตรวจสอบสิทธิ์
    const tables = await query(
      'SELECT t.*, s.owner_id FROM shop_tables t JOIN shops s ON t.shop_id = s.id WHERE t.id = ?',
      [tableId]
    );

    if (tables.length === 0) {
      return NextResponse.json({ error: 'ไม่พบโต๊ะ' }, { status: 404 });
    }

    if (session.user.role !== 'admin' && String(session.user.shopId) !== String(tables[0].shop_id)) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์แก้ไข' }, { status: 403 });
    }

    const updates = [];
    const values = [];

    if (tableName !== undefined) {
      updates.push('table_name = ?');
      values.push(tableName);
    }
    if (isActive !== undefined) {
      updates.push('is_active = ?');
      values.push(isActive);
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: 'ไม่มีข้อมูลให้อัปเดต' }, { status: 400 });
    }

    values.push(tableId);
    await query(`UPDATE shop_tables SET ${updates.join(', ')} WHERE id = ?`, values);

    return NextResponse.json({ success: true, message: 'อัปเดตโต๊ะสำเร็จ' });
  } catch (error) {
    console.error('Update table error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

/**
 * DELETE /api/tables — ลบโต๊ะ
 * Body: { tableId } หรือ { shopId, tableIds: [1,2,3] }
 */
export async function DELETE(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const body = await request.json();
    const { tableId, shopId, tableIds } = body;

    if (tableId) {
      // ลบโต๊ะเดียว
      const tables = await query('SELECT shop_id FROM shop_tables WHERE id = ?', [tableId]);
      if (tables.length === 0) {
        return NextResponse.json({ error: 'ไม่พบโต๊ะ' }, { status: 404 });
      }
      if (session.user.role !== 'admin' && String(session.user.shopId) !== String(tables[0].shop_id)) {
        return NextResponse.json({ error: 'ไม่มีสิทธิ์ลบ' }, { status: 403 });
      }
      await query('DELETE FROM shop_tables WHERE id = ?', [tableId]);
    } else if (shopId && tableIds && tableIds.length > 0) {
      // ลบหลายโต๊ะ
      if (session.user.role !== 'admin' && String(session.user.shopId) !== String(shopId)) {
        return NextResponse.json({ error: 'ไม่มีสิทธิ์ลบ' }, { status: 403 });
      }
      const placeholders = tableIds.map(() => '?').join(',');
      await query(
        `DELETE FROM shop_tables WHERE id IN (${placeholders}) AND shop_id = ?`,
        [...tableIds, shopId]
      );
    } else {
      return NextResponse.json({ error: 'ต้องระบุ tableId หรือ tableIds' }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: 'ลบโต๊ะสำเร็จ' });
  } catch (error) {
    console.error('Delete table error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
