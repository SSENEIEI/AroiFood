import pool from './db.js';

/**
 * Queue Number Generator (Concurrency-Safe)
 * 
 * ใช้ MySQL atomic operation เพื่อป้องกัน Race Condition:
 * INSERT ... ON DUPLICATE KEY UPDATE เป็น atomic operation ใน InnoDB
 * ทำให้ลูกค้า 2 คนที่กดพร้อมกันจะไม่ได้หมายเลขคิวซ้ำกัน
 * 
 * @param {number} shopId - ID ร้านค้า
 * @returns {Promise<number>} - หมายเลขคิวถัดไป
 */
export async function getNextQueueNumber(shopId) {
  const connection = await pool.getConnection();
  
  try {
    // ใช้ INSERT ... ON DUPLICATE KEY UPDATE เพื่อ atomic increment
    // ถ้ายังไม่มี row สำหรับวันนี้ → INSERT ด้วย last_number = 1
    // ถ้ามีแล้ว → UPDATE last_number + 1
    await connection.execute(
      `INSERT INTO queue_counters (shop_id, counter_date, last_number) 
       VALUES (?, CURDATE(), 1) 
       ON DUPLICATE KEY UPDATE last_number = last_number + 1`,
      [shopId]
    );
    
    // ดึง last_number ปัจจุบัน (ที่พึ่ง increment)
    const [rows] = await connection.execute(
      `SELECT last_number FROM queue_counters 
       WHERE shop_id = ? AND counter_date = CURDATE()`,
      [shopId]
    );
    
    return rows[0].last_number;
  } finally {
    connection.release();
  }
}

/**
 * ดึงหมายเลขคิวปัจจุบัน (ไม่ increment)
 */
export async function getCurrentQueueNumber(shopId) {
  const [rows] = await pool.execute(
    `SELECT last_number FROM queue_counters 
     WHERE shop_id = ? AND counter_date = CURDATE()`,
    [shopId]
  );
  
  return rows[0]?.last_number || 0;
}
