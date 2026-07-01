import QRCode from 'qrcode';

/**
 * สร้าง QR Code สำหรับร้านค้า (Static QR — ลูกค้าสแกนเพื่อสั่งอาหาร)
 * URL จะเป็น: {BASE_URL}/q/{shopSlug}
 * 
 * @param {string} shopSlug - URL slug ของร้าน
 * @returns {Promise<string>} - QR Code เป็น Data URL (base64 PNG)
 */
export async function generateShopQR(shopSlug) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const shopUrl = `${baseUrl}/q/${shopSlug}`;
  
  const qrDataUrl = await QRCode.toDataURL(shopUrl, {
    errorCorrectionLevel: 'H', // High correction สำหรับปริ้นท์
    margin: 3,
    width: 400,
    color: {
      dark: '#1a1a2e',
      light: '#ffffff',
    },
  });
  
  return qrDataUrl;
}

/**
 * สร้าง QR Code เป็น SVG
 */
export async function generateShopQRSvg(shopSlug) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const shopUrl = `${baseUrl}/q/${shopSlug}`;
  
  const svg = await QRCode.toString(shopUrl, {
    type: 'svg',
    errorCorrectionLevel: 'H',
    margin: 3,
    width: 400,
  });
  
  return svg;
}
