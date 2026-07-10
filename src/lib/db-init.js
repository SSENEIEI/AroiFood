import pool from './db.js';
import bcrypt from 'bcryptjs';

/**
 * Database Initialization Script
 * สร้างตารางทั้งหมดอัตโนมัติ (CREATE TABLE IF NOT EXISTS)
 * รันตอนเริ่ม application ครั้งแรก
 */
export async function initDatabase() {
  const connection = await pool.getConnection();

  try {
    console.log('🔄 Initializing database...');

    // ตาราง users (รวม admin, owner, staff)
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        phone VARCHAR(20) DEFAULT NULL,
        role ENUM('admin', 'owner', 'staff') NOT NULL DEFAULT 'owner',
        shop_id INT DEFAULT NULL,
        is_active BOOLEAN DEFAULT true,
        reset_token VARCHAR(255) DEFAULT NULL,
        reset_token_expires DATETIME DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_email (email),
        INDEX idx_role (role),
        INDEX idx_shop_id (shop_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // ตาราง shops (ร้านค้า)
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS shops (
        id INT AUTO_INCREMENT PRIMARY KEY,
        owner_id INT NOT NULL,
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(100) NOT NULL UNIQUE,
        description TEXT DEFAULT NULL,
        logo_url VARCHAR(500) DEFAULT NULL,
        cover_url VARCHAR(500) DEFAULT NULL,
        promptpay_id VARCHAR(20) DEFAULT NULL,
        promptpay_name VARCHAR(255) DEFAULT NULL,
        is_open BOOLEAN DEFAULT true,
        table_mode ENUM('disabled', 'pickup', 'serve') DEFAULT 'disabled',
        subscription_expire_date DATE DEFAULT NULL,
        status ENUM('active', 'suspended', 'expired') DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_slug (slug),
        INDEX idx_status (status),
        INDEX idx_owner_id (owner_id),
        FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // เพิ่มคอลัมน์ table_mode ถ้ายังไม่มี (สำหรับ DB เดิม)
    try {
      await connection.execute(`ALTER TABLE shops ADD COLUMN table_mode ENUM('disabled', 'pickup', 'serve') DEFAULT 'disabled' AFTER is_open`);
      console.log('  ➕ Added table_mode column to shops');
    } catch (e) {
      if (!e.message.includes('Duplicate column')) throw e;
    }

    // อัปเดต users FK หลังจากสร้าง shops แล้ว
    // (ข้าม FK constraint เพราะเป็น circular reference — ใช้ INDEX แทน)

    // ตาราง shop_slug_aliases (เก็บ slug เก่าเพื่อไม่ให้ QR/link เดิมพังหลังเปลี่ยนชื่อร้าน)
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS shop_slug_aliases (
        slug VARCHAR(100) PRIMARY KEY,
        shop_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_shop_id (shop_id),
        FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // ตาราง menu_categories (หมวดหมู่เมนู)
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS menu_categories (
        id INT AUTO_INCREMENT PRIMARY KEY,
        shop_id INT NOT NULL,
        name VARCHAR(255) NOT NULL,
        sort_order INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_shop_id (shop_id),
        FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // ตาราง menus (เมนูอาหาร)
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS menus (
        id INT AUTO_INCREMENT PRIMARY KEY,
        shop_id INT NOT NULL,
        category_id INT DEFAULT NULL,
        name VARCHAR(255) NOT NULL,
        description TEXT DEFAULT NULL,
        price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
        image_url VARCHAR(500) DEFAULT NULL,
        is_available BOOLEAN DEFAULT true,
        is_recommended BOOLEAN DEFAULT false,
        sort_order INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_shop_id (shop_id),
        INDEX idx_category_id (category_id),
        INDEX idx_available (is_available),
        FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
        FOREIGN KEY (category_id) REFERENCES menu_categories(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // ตาราง orders (ออเดอร์)
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        shop_id INT NOT NULL,
        order_number VARCHAR(30) NOT NULL,
        queue_number INT DEFAULT NULL,
        table_id INT DEFAULT NULL,
        order_type ENUM('takeaway', 'dine_in') DEFAULT 'takeaway',
        customer_name VARCHAR(255) DEFAULT NULL,
        customer_phone VARCHAR(20) DEFAULT NULL,
        total_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
        status ENUM('pending_payment', 'pending_confirm', 'preparing', 'ready', 'completed', 'cancelled') DEFAULT 'pending_payment',
        slip_url VARCHAR(500) DEFAULT NULL,
        notes TEXT DEFAULT NULL,
        order_date DATE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_shop_id (shop_id),
        INDEX idx_status (status),
        INDEX idx_order_date (order_date),
        INDEX idx_order_number (order_number),
        INDEX idx_queue (shop_id, order_date, queue_number),
        INDEX idx_table_id (table_id),
        FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // เพิ่มคอลัมน์ table_id และ order_type ถ้ายังไม่มี (สำหรับ DB เดิม)
    try {
      await connection.execute(`ALTER TABLE orders ADD COLUMN table_id INT DEFAULT NULL AFTER queue_number`);
      console.log('  ➕ Added table_id column to orders');
    } catch (e) {
      if (!e.message.includes('Duplicate column')) throw e;
    }
    try {
      await connection.execute(`ALTER TABLE orders ADD COLUMN order_type ENUM('takeaway', 'dine_in') DEFAULT 'takeaway' AFTER table_id`);
      console.log('  ➕ Added order_type column to orders');
    } catch (e) {
      if (!e.message.includes('Duplicate column')) throw e;
    }

    // ตาราง order_items (รายการอาหารในออเดอร์)
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT NOT NULL,
        menu_id INT DEFAULT NULL,
        menu_name VARCHAR(255) NOT NULL,
        quantity INT NOT NULL DEFAULT 1,
        unit_price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
        special_instructions TEXT DEFAULT NULL,
        INDEX idx_order_id (order_id),
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (menu_id) REFERENCES menus(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // ตาราง transactions (ค่าเช่าระบบ)
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS transactions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        shop_id INT NOT NULL,
        amount DECIMAL(10,2) NOT NULL DEFAULT 69.00,
        payment_method VARCHAR(50) DEFAULT 'promptpay',
        slip_url VARCHAR(500) DEFAULT NULL,
        status ENUM('pending', 'confirmed', 'rejected') DEFAULT 'pending',
        period_start DATE DEFAULT NULL,
        period_end DATE DEFAULT NULL,
        confirmed_by INT DEFAULT NULL,
        confirmed_at TIMESTAMP NULL DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_shop_id (shop_id),
        INDEX idx_status (status),
        FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // ตาราง queue_counters (ตัวนับคิว — reset ทุกวัน)
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS queue_counters (
        id INT AUTO_INCREMENT PRIMARY KEY,
        shop_id INT NOT NULL,
        counter_date DATE NOT NULL,
        last_number INT NOT NULL DEFAULT 0,
        UNIQUE KEY uk_shop_date (shop_id, counter_date),
        FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // ตาราง support_messages (แชทติดต่อแอดมิน)
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS support_messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        shop_id INT NOT NULL,
        sender ENUM('shop', 'admin') NOT NULL,
        message TEXT NOT NULL,
        is_read BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_shop_id (shop_id),
        FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // ตาราง shop_tables (โต๊ะในร้าน)
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS shop_tables (
        id INT AUTO_INCREMENT PRIMARY KEY,
        shop_id INT NOT NULL,
        table_number INT NOT NULL,
        table_name VARCHAR(100) DEFAULT NULL,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uk_shop_table (shop_id, table_number),
        INDEX idx_shop_id (shop_id),
        FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // ตาราง uploads สำหรับเก็บรูปเมนูและสลิปในฐานข้อมูล
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS uploads (
        id VARCHAR(36) PRIMARY KEY,
        folder VARCHAR(50) NOT NULL,
        file_name VARCHAR(255) NOT NULL,
        content_type VARCHAR(100) NOT NULL,
        file_size INT NOT NULL,
        data LONGBLOB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_folder (folder),
        INDEX idx_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // ตาราง otp_verifications สำหรับการยืนยันอีเมล
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS otp_verifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(20) DEFAULT NULL,
        otp_code VARCHAR(6) NOT NULL,
        expires_at DATETIME NOT NULL,
        is_verified BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_email (email),
        INDEX idx_phone (phone),
        INDEX idx_otp_code (otp_code)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Migrate DB เดิมที่เคยเก็บ OTP ตามเบอร์มือถือ
    try {
      await connection.execute(`ALTER TABLE otp_verifications ADD COLUMN email VARCHAR(255) DEFAULT NULL AFTER id`);
      console.log('  ➕ Added email column to otp_verifications');
    } catch (e) {
      if (!e.message.includes('Duplicate column')) throw e;
    }

    try {
      await connection.execute('ALTER TABLE otp_verifications MODIFY phone VARCHAR(20) DEFAULT NULL');
    } catch (e) {
      if (!e.message.includes("Unknown column 'phone'")) throw e;
    }

    try {
      await connection.execute('ALTER TABLE otp_verifications ADD INDEX idx_email (email)');
      console.log('  ➕ Added email index to otp_verifications');
    } catch (e) {
      if (!e.message.includes('Duplicate key name')) throw e;
    }

    // สร้าง Admin account ถ้ายังไม่มี
    const adminEmail = process.env.ADMIN_EMAIL || 'phachrphlmikaew500@gmail.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123456';

    const [existingAdmin] = await connection.execute(
      'SELECT id FROM users WHERE email = ? AND role = ?',
      [adminEmail, 'admin']
    );

    if (existingAdmin.length === 0) {
      const hashedPassword = await bcrypt.hash(adminPassword, 12);
      await connection.execute(
        'INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)',
        [adminEmail, hashedPassword, 'System Admin', 'admin']
      );
      console.log(`✅ Admin account created: ${adminEmail}`);
    }

    console.log('✅ Database initialized successfully!');
    return true;
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  } finally {
    connection.release();
  }
}

// เรียกจาก CLI: node scripts/db-init.js
// หรือเรียกจาก API route ตอน startup
