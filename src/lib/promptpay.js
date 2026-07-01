import generatePayload from 'promptpay-qr';
import QRCode from 'qrcode';

/**
 * สร้าง PromptPay QR Code (Dynamic — ระบุจำนวนเงิน)
 * @param {string} promptpayId - เบอร์พร้อมเพย์ หรือ เลขบัตรประชาชน
 * @param {number} amount - จำนวนเงิน (บาท)
 * @returns {Promise<string>} - QR Code เป็น Data URL (base64 PNG)
 */
export async function generatePromptPayQR(promptpayId, amount) {
  // ลบขีด, ช่องว่าง ออกจากเบอร์
  const cleanId = promptpayId.replace(/[-\s]/g, '');
  
  // สร้าง EMVCo payload
  const payload = generatePayload(cleanId, { amount: parseFloat(amount) });
  
  // แปลงเป็น QR Code data URL
  const qrDataUrl = await QRCode.toDataURL(payload, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 300,
    color: {
      dark: '#1a1a2e',
      light: '#ffffff',
    },
  });
  
  return qrDataUrl;
}

/**
 * สร้าง PromptPay QR Code เป็น SVG string
 */
export async function generatePromptPayQRSvg(promptpayId, amount) {
  const cleanId = promptpayId.replace(/[-\s]/g, '');
  const payload = generatePayload(cleanId, { amount: parseFloat(amount) });
  
  const svg = await QRCode.toString(payload, {
    type: 'svg',
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 300,
  });
  
  return svg;
}
