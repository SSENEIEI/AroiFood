/**
 * Utility Functions for AroiFood
 */

/**
 * Format ราคาเป็นรูปแบบไทย
 * @param {number} amount 
 * @returns {string} เช่น "฿50.00"
 */
export function formatPrice(amount) {
  return `฿${Number(amount).toLocaleString('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Format วันที่เป็นรูปแบบไทย
 * รองรับ Date object จาก MySQL ที่อาจถูก shift timezone
 * @param {string|Date} date 
 * @returns {string}
 */
export function formatDate(date) {
  if (!date) return '-';
  
  let d;
  if (date instanceof Date) {
    // Date object จาก MySQL: ใช้ UTC values เพื่อหลีกเลี่ยง timezone shift
    d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  } else {
    // String: แปลงตรงๆ
    const str = String(date).slice(0, 10);
    const [y, m, dy] = str.split('-').map(Number);
    d = new Date(Date.UTC(y, m - 1, dy));
  }
  
  return d.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Format วันที่ + เวลา
 */
export function formatDateTime(date) {
  return new Date(date).toLocaleString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * สร้าง Order Number (e.g. ORD-20240701-001)
 * @param {number} sequence 
 * @returns {string}
 */
export function generateOrderNumber(sequence) {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
  const seqStr = String(sequence).padStart(3, '0');
  return `ORD-${dateStr}-${seqStr}`;
}

/**
 * สร้าง slug จากชื่อร้าน (URL-friendly)
 * @param {string} text 
 * @returns {string}
 */
export function generateSlug(text) {
  return text
    .toLowerCase()
    .replace(/[^\u0E00-\u0E7Fa-z0-9\s-]/g, '') // keep Thai, alphanumeric
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
    + '-' + Date.now().toString(36); // append unique suffix
}

/**
 * สถานะออเดอร์ → ข้อความภาษาไทย
 */
export const ORDER_STATUS = {
  pending_payment: { label: 'รอชำระเงิน', color: '#f59e0b' },
  pending_confirm: { label: 'รอยืนยัน', color: '#3b82f6' },
  preparing: { label: 'กำลังเตรียม', color: '#8b5cf6' },
  ready: { label: 'พร้อมรับ', color: '#10b981' },
  completed: { label: 'เสร็จสิ้น', color: '#6b7280' },
  cancelled: { label: 'ยกเลิก', color: '#ef4444' },
};

/**
 * สถานะ Subscription → ข้อความภาษาไทย
 */
export const SHOP_STATUS = {
  active: { label: 'ใช้งาน', color: '#10b981' },
  suspended: { label: 'ถูกระงับ', color: '#ef4444' },
  expired: { label: 'หมดอายุ', color: '#f59e0b' },
};

/**
 * ตรวจสอบว่า subscription ยังไม่หมดอายุ
 * รองรับทั้ง Date object จาก MySQL และ string format
 * ใช้ timezone ประเทศไทย (UTC+7) เป็นหลัก
 */
export function isSubscriptionActive(expireDate) {
  if (!expireDate) return false;
  
  // แปลง expireDate → YYYY-MM-DD string โดยไม่สนใจ timezone shift
  let expireDateStr;
  if (expireDate instanceof Date) {
    // Date object จาก MySQL: ใช้ UTC values เพื่อหลีกเลี่ยง timezone shift
    const y = expireDate.getUTCFullYear();
    const m = String(expireDate.getUTCMonth() + 1).padStart(2, '0');
    const d = String(expireDate.getUTCDate()).padStart(2, '0');
    expireDateStr = `${y}-${m}-${d}`;
  } else {
    // String format: ตัด T ออกเหลือแค่ YYYY-MM-DD
    expireDateStr = String(expireDate).slice(0, 10);
  }
  
  // วันที่ปัจจุบัน ใน timezone ไทย (UTC+7)
  const now = new Date();
  const thaiNow = new Date(now.getTime() + (7 * 60 * 60 * 1000));
  const todayStr = thaiNow.toISOString().slice(0, 10);
  
  // เทียบ string วันที่ตรงๆ (YYYY-MM-DD >= YYYY-MM-DD)
  return expireDateStr >= todayStr;
}

/**
 * สร้างชื่อไฟล์ unique สำหรับ upload
 */
export function generateFileName(originalName) {
  const ext = originalName.split('.').pop();
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `${timestamp}-${random}.${ext}`;
}

/**
 * Validate เบอร์ PromptPay (เบอร์โทร 10 หลัก หรือ เลขบัตร 13 หลัก)
 */
export function isValidPromptPayId(id) {
  const cleaned = id.replace(/[-\s]/g, '');
  return /^\d{10}$/.test(cleaned) || /^\d{13}$/.test(cleaned);
}
