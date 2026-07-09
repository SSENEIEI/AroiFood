/**
 * Database Initialization CLI Script
 * Usage: npm run db:init
 * 
 * สร้างตารางฐานข้อมูลทั้งหมดอัตโนมัติ
 */

// ใช้ dynamic import เพราะ lib/db-init.js ใช้ ES modules
async function main() {
  try {
    // ต้อง set env ก่อน (dotenv)
    const { config } = await import('dotenv');
    config({ path: '.env.local' });
    
    // Create database first if not exists
    const mysql = await import('mysql2/promise');
    const connection = await mysql.createConnection({
      host: process.env.MYSQL_HOST || 'localhost',
      port: Number(process.env.MYSQL_PORT || 3306),
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || '',
      ssl: process.env.MYSQL_HOST && process.env.MYSQL_HOST.includes('tidbcloud') ? {
        minVersion: 'TLSv1.2',
        rejectUnauthorized: true
      } : undefined,
    });
    
    const dbName = process.env.MYSQL_DATABASE || 'aroifood';
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    await connection.end();
    
    const { initDatabase } = await import('../src/lib/db-init.js');
    await initDatabase();
    
    console.log('\n🎉 Database setup complete!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error('💡 ตรวจสอบให้แน่ใจว่า:');
    console.error('   1. MySQL server กำลังรันอยู่');
    console.error('   2. ข้อมูลใน .env.local ถูกต้อง');
    console.error('   3. ฐานข้อมูลชื่อ "aroifood" ถูกสร้างใน MySQL แล้ว');
    process.exit(1);
  }
}

main();
