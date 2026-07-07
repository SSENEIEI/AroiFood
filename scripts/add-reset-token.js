/**
 * Migration: เพิ่ม column reset_token และ reset_token_expires ใน users table
 * รัน: node scripts/add-reset-token.js
 */

async function main() {
  const { config } = await import('dotenv');
  config({ path: '.env.local' });

  const mysql = await import('mysql2/promise');
  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST,
    port: Number(process.env.MYSQL_PORT || 4000),
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
  });

  try {
    console.log('🔄 Adding reset_token columns to users table...');

    await connection.query(`
      ALTER TABLE users
        ADD COLUMN IF NOT EXISTS reset_token VARCHAR(255) DEFAULT NULL,
        ADD COLUMN IF NOT EXISTS reset_token_expires DATETIME DEFAULT NULL
    `);

    console.log('✅ Migration complete!');
  } catch (err) {
    // TiDB อาจไม่รองรับ IF NOT EXISTS ใน ALTER COLUMN — ลองแบบ ignore error
    if (err.code === 'ER_DUP_FIELDNAME') {
      console.log('ℹ️  Columns already exist, skipping.');
    } else {
      console.error('❌ Migration failed:', err.message);
    }
  } finally {
    await connection.end();
    process.exit(0);
  }
}

main();
