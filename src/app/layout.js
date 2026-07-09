import './globals.css';

export const metadata = {
  title: 'AroiFood — ระบบสั่งอาหารและจัดการคิวอัจฉริยะ',
  description: 'ระบบกลางสำหรับร้านค้าอาหาร สั่งอาหารผ่าน QR Code จ่ายเงินผ่าน PromptPay รับคิวอัตโนมัติ เริ่มต้นเพียง 69 บาท/เดือน',
  keywords: 'สั่งอาหาร, คิวอาหาร, QR Code, PromptPay, ร้านอาหาร, ระบบจัดการร้าน',
  openGraph: {
    title: 'AroiFood — ระบบสั่งอาหารและจัดการคิวอัจฉริยะ',
    description: 'เปิดร้านออนไลน์ง่ายๆ ลูกค้าสแกน QR สั่งอาหาร จ่ายเงินผ่าน PromptPay ได้คิวทันที',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="th">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#f97316" />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
