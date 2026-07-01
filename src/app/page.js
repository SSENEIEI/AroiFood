import Link from 'next/link';

export default function HomePage() {
  return (
    <>
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-inner">
          <Link href="/" className="navbar-brand">
            🍜 <span>AroiFood</span>
          </Link>
          <div className="navbar-links">
            <Link href="/login" className="btn btn-ghost btn-sm">
              เข้าสู่ระบบ
            </Link>
            <Link href="/register" className="btn btn-primary btn-sm">
              เปิดร้านฟรี
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content animate-fadeIn">
          <div className="hero-badge">
            🚀 เริ่มต้นเพียง 50 บาท/เดือน
          </div>
          <h1>
            ระบบสั่งอาหาร<br />
            <span className="text-gradient">& จัดการคิวอัจฉริยะ</span>
          </h1>
          <p className="hero-subtitle">
            ลูกค้าสแกน QR Code สั่งอาหาร จ่ายเงินผ่าน PromptPay
            <br />
            ได้คิวทันที ไม่ต้องรอยืนต่อแถว ร้านค้าจัดการง่ายผ่าน Dashboard
          </p>
          <div className="hero-buttons">
            <Link href="/register" className="btn btn-primary btn-lg">
              🏪 เปิดร้านเลย
            </Link>
            <Link href="/login" className="btn btn-secondary btn-lg">
              เข้าสู่ระบบ
            </Link>
          </div>

          {/* Features */}
          <div className="hero-features">
            <div className="hero-feature-card animate-slideUp stagger-1">
              <div className="hero-feature-icon">📱</div>
              <div className="hero-feature-title">สแกน QR สั่งอาหาร</div>
              <div className="hero-feature-text">
                ลูกค้าสแกน QR Code หน้าร้าน เลือกเมนู สั่งอาหารได้ทันที ไม่ต้องโหลดแอป
              </div>
            </div>
            <div className="hero-feature-card animate-slideUp stagger-2">
              <div className="hero-feature-icon">💳</div>
              <div className="hero-feature-title">จ่ายผ่าน PromptPay</div>
              <div className="hero-feature-text">
                สร้าง QR Code พร้อมเพย์อัตโนมัติ ล็อกยอดเงินเป๊ะ เงินเข้าบัญชีร้านโดยตรง
              </div>
            </div>
            <div className="hero-feature-card animate-slideUp stagger-3">
              <div className="hero-feature-icon">🎫</div>
              <div className="hero-feature-title">รับคิวอัตโนมัติ</div>
              <div className="hero-feature-text">
                หลังจ่ายเงินและยืนยัน ลูกค้าได้หมายเลขคิว ติดตามสถานะแบบ Real-time
              </div>
            </div>
            <div className="hero-feature-card animate-slideUp stagger-4">
              <div className="hero-feature-icon">📊</div>
              <div className="hero-feature-title">Dashboard ร้านค้า</div>
              <div className="hero-feature-text">
                ดูออเดอร์แบบ Real-time จัดการเมนู ดูสลิป ยืนยันออเดอร์ ใช้ง่ายบน Tablet
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="price-section">
        <div className="container text-center">
          <h2 className="mb-md">ราคาเริ่มต้นสุดคุ้ม</h2>
          <p className="mb-xl" style={{ color: 'var(--text-secondary)' }}>
            ไม่มีค่าธรรมเนียมต่อออเดอร์ ไม่หักเปอร์เซ็นต์จากยอดขาย
          </p>
          <div className="price-card">
            <div className="price-amount">
              ฿50 <span className="price-period">/ เดือน</span>
            </div>
            <ul className="price-features">
              <li>อัปโหลดเมนูไม่จำกัด</li>
              <li>รับออเดอร์ไม่จำกัด</li>
              <li>QR Code PromptPay อัตโนมัติ</li>
              <li>Dashboard Real-time</li>
              <li>ระบบคิวอัจฉริยะ</li>
              <li>รองรับ Mobile & Tablet</li>
              <li>เงินเข้าบัญชีร้านโดยตรง 100%</li>
            </ul>
            <Link href="/register" className="btn btn-primary btn-lg btn-full">
              เริ่มใช้งานเลย
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section style={{ padding: '4rem 1.5rem' }}>
        <div className="container text-center">
          <h2 className="mb-md">วิธีการทำงาน</h2>
          <p className="mb-xl" style={{ color: 'var(--text-secondary)' }}>
            เริ่มต้นง่ายๆ ใน 3 ขั้นตอน
          </p>
          <div className="hero-features">
            <div className="hero-feature-card">
              <div className="hero-feature-icon">1️⃣</div>
              <div className="hero-feature-title">สมัครและเปิดร้าน</div>
              <div className="hero-feature-text">
                สมัครสมาชิก กรอกข้อมูลร้าน เบอร์ PromptPay
                และอัปโหลดเมนูอาหาร
              </div>
            </div>
            <div className="hero-feature-card">
              <div className="hero-feature-icon">2️⃣</div>
              <div className="hero-feature-title">แปะ QR Code หน้าร้าน</div>
              <div className="hero-feature-text">
                ดาวน์โหลด QR Code จากระบบ
                ปริ้นท์แปะหน้าร้านให้ลูกค้าสแกน
              </div>
            </div>
            <div className="hero-feature-card">
              <div className="hero-feature-icon">3️⃣</div>
              <div className="hero-feature-title">รับออเดอร์ จัดอาหาร</div>
              <div className="hero-feature-text">
                เปิด Dashboard ทิ้งไว้ ออเดอร์เด้งมาเอง
                ยืนยัน แล้วจัดอาหารตามคิว
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '2rem',
        textAlign: 'center',
        borderTop: '1px solid var(--border-light)',
        color: 'var(--text-tertiary)',
        fontSize: '0.875rem',
      }}>
        <p>🍜 AroiFood — ระบบสั่งอาหารและจัดการคิวอัจฉริยะ</p>
        <p style={{ marginTop: '0.5rem' }}>© {new Date().getFullYear()} AroiFood. All rights reserved.</p>
      </footer>
    </>
  );
}
