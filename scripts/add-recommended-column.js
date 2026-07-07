import pool from '../src/lib/db.js';

async function migrate() {
  const connection = await pool.getConnection();
  try {
    console.log('Adding is_recommended column to menus table...');
    await connection.execute('ALTER TABLE menus ADD COLUMN is_recommended BOOLEAN DEFAULT false');
    console.log('Successfully added is_recommended column!');
  } catch (err) {
    if (err.code === 'ER_DUP_FIELDNAME') {
      console.log('Column is_recommended already exists. Skipping...');
    } else {
      console.error('Migration failed:', err);
    }
  } finally {
    connection.release();
    process.exit(0);
  }
}

migrate();
