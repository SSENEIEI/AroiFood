import { randomUUID } from 'crypto';
import { query } from './db';
import { generateFileName } from './utils';

const MAX_IMAGE_SIZE = 4 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const ALLOWED_FOLDERS = ['menus', 'slips', 'logos', 'covers'];
let uploadTableReady;

export class UploadError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = 'UploadError';
    this.status = status;
  }
}

export function validateImageUpload(file, folder) {
  if (!file) {
    throw new UploadError('ไม่มีไฟล์ที่อัปโหลด');
  }

  if (!ALLOWED_FOLDERS.includes(folder)) {
    throw new UploadError('ประเภทการอัปโหลดไม่ถูกต้อง');
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new UploadError('รองรับเฉพาะไฟล์ภาพ (JPEG, PNG, WebP, GIF)');
  }

  if (file.size > MAX_IMAGE_SIZE) {
    throw new UploadError('ขนาดไฟล์ต้องไม่เกิน 4MB');
  }
}

async function ensureUploadTable() {
  if (!uploadTableReady) {
    uploadTableReady = query(`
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
  }

  return uploadTableReady;
}

export async function getDatabaseUpload(uploadId) {
  await ensureUploadTable();

  const rows = await query(
    'SELECT file_name, content_type, file_size, data, created_at FROM uploads WHERE id = ? LIMIT 1',
    [uploadId]
  );

  return rows[0] || null;
}

async function uploadImageToDatabase(file, folder) {
  await ensureUploadTable();

  const fileName = generateFileName(file.name || 'upload.png');
  const uploadId = randomUUID();
  const bytes = Buffer.from(await file.arrayBuffer());

  await query(
    `INSERT INTO uploads (id, folder, file_name, content_type, file_size, data)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [uploadId, folder, fileName, file.type, file.size, bytes]
  );

  return {
    url: `/api/uploads/${uploadId}`,
    fileName,
    storage: 'database',
  };
}

export async function uploadImageFile(file, folder) {
  validateImageUpload(file, folder);
  return uploadImageToDatabase(file, folder);
}
