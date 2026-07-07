import mysql from 'mysql2/promise';

/**
 * MySQL Connection Pool (Singleton)
 * ใช้ pool เดียวกันทั้ง application เพื่อประหยัด connections
 */
const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'aroifood',
  ssl: process.env.MYSQL_HOST && process.env.MYSQL_HOST.includes('tidbcloud') ? {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: true
  } : undefined,
  connectionLimit: 10,
  waitForConnections: true,
  queueLimit: 0,
  // Timezone สำหรับประเทศไทย
  timezone: '+07:00',
  // Convert DECIMAL to number
  decimalNumbers: true,
});

export default pool;

/**
 * Helper: Execute query with params
 * @param {string} sql - SQL query
 * @param {Array} params - Query parameters
 * @returns {Promise<Array>} - Query results
 */
export async function query(sql, params = []) {
  const [results] = await pool.execute(sql, params);
  return results;
}

/**
 * Helper: Get single row
 */
export async function queryOne(sql, params = []) {
  const results = await query(sql, params);
  return results[0] || null;
}

/**
 * Helper: Insert and return insertId
 */
export async function insert(sql, params = []) {
  const [result] = await pool.execute(sql, params);
  return result.insertId;
}

/**
 * Helper: Transaction wrapper
 */
export async function transaction(callback) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
