import { put } from '@vercel/blob';
import { generateFileName } from './utils';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const ALLOWED_FOLDERS = ['menus', 'slips', 'logos', 'covers'];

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
    throw new UploadError('ขนาดไฟล์ต้องไม่เกิน 5MB');
  }
}

export async function uploadImageToBlob(file, folder) {
  validateImageUpload(file, folder);

  if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.VERCEL_OIDC_TOKEN) {
    throw new UploadError(
      'ยังไม่ได้ตั้งค่า Blob Storage กรุณาเพิ่ม BLOB_READ_WRITE_TOKEN ใน Vercel Environment Variables',
      503
    );
  }

  const fileName = generateFileName(file.name || 'upload.png');
  const blob = await put(`${folder}/${fileName}`, file, {
    access: 'public',
    contentType: file.type,
  });

  return { url: blob.url, fileName };
}
