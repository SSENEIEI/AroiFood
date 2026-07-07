import { LRUCache } from 'lru-cache';

/**
 * In-memory Rate Limiter
 * ใช้ LRUCache เก็บ IP Address และจำนวนครั้งที่ส่งคำขอ
 */
const tokenCache = new LRUCache({
  max: 500, // รองรับ 500 IP พร้อมกัน
  ttl: 60000, // ค่าเริ่มต้น 1 นาที
});

export function rateLimit(request, limit = 10, windowMs = 60000) {
  // ดึง IP Address จาก headers (Vercel/Cloudflare จะแนบมาใน x-forwarded-for หรือ x-real-ip)
  let ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
  if (ip.includes(',')) {
    ip = ip.split(',')[0].trim(); // เอา IP ตัวแรก (client IP)
  }

  const tokenCount = tokenCache.get(ip) || [0];
  
  if (tokenCount[0] === 0) {
    // Set TTL ใหม่
    tokenCache.set(ip, tokenCount, { ttl: windowMs });
  }

  tokenCount[0] += 1;

  const currentUsage = tokenCount[0];
  const isRateLimited = currentUsage > limit;

  return {
    isRateLimited,
    ip,
    currentUsage,
  };
}
