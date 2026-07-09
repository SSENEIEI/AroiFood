import Link from 'next/link';
import Image from 'next/image';
import { Store, Rocket, Smartphone, CreditCard, Ticket, LayoutDashboard, UserPlus, QrCode, ChefHat, CheckCircle2, ArrowRight, Table2, UtensilsCrossed, ShoppingBag, Lightbulb, Star } from 'lucide-react';

export default function HomePage() {
  return (
    <>
      {/* Navbar */}
      <nav className="navbar" style={{ padding: '0 1.5rem' }}>
        <div className="navbar-inner" style={{ maxWidth: '1200px', margin: '0 auto', height: '80px' }}>
          <Link href="/" className="navbar-brand" style={{ display: 'flex', alignItems: 'center' }}>
            <img src="/Logo.png" alt="AroiFood Logo" style={{ height: '60px', width: 'auto' }} />
          </Link>
          <div className="navbar-links">
            <Link href="/blog" className="btn btn-ghost btn-sm" style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
              บทความ
            </Link>
            <Link href="/login" className="btn btn-ghost btn-sm" style={{ fontWeight: 600 }}>
              เข้าสู่ระบบ
            </Link>
            <Link href="/register" className="btn btn-primary btn-sm" style={{ fontWeight: 600 }}>
              ทดลองเปิดร้านฟรี
            </Link>
          </div>
        </div>
      </nav>

      {/* Premium Hero Section */}
      <section className="hero-premium">
        <div className="hero-premium-content animate-fadeIn">
          <div className="hero-badge" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', background: 'var(--primary-50)', color: 'var(--primary-600)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-full)', fontSize: '0.875rem', fontWeight: 600, marginBottom: '1.5rem', border: '1px solid var(--primary-200)' }}>
            <Rocket size={16} /> ยกระดับร้านอาหารของคุณสู่อนาคต
          </div>
          <h1>
            ระบบสั่งอาหารและจัดการคิว<br />
            <span className="text-gradient">อัจฉริยะแบบครบวงจร</span>
          </h1>
          <p className="hero-premium-subtitle">
            เปลี่ยนสมาร์ทโฟนของลูกค้าให้เป็นเมนูและจุดชำระเงิน ลดความวุ่นวายหน้าร้าน
            บอกลาการต่อคิวที่แสนน่าเบื่อ ด้วยระบบจัดการร้านอาหารที่ใช้งานง่ายที่สุด
          </p>
          <div className="hero-buttons" style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
            <Link href="/register" className="btn btn-primary btn-lg" style={{ fontSize: '1.125rem' }}>
              เริ่มต้นใช้งานฟรี 7 วัน <ArrowRight size={20} />
            </Link>
            <Link href="/#how-it-works" className="btn btn-secondary btn-lg" style={{ fontSize: '1.125rem' }}>
              ดูวิธีการทำงาน
            </Link>
          </div>
          <div style={{ color: 'var(--text-tertiary)', fontSize: '0.875rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><CheckCircle2 size={16} color="var(--success-500)" /> ไม่ต้องติดตั้งแอป</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><CheckCircle2 size={16} color="var(--success-500)" /> เงินเข้าบัญชีโดยตรง</span>
          </div>
        </div>
      </section>

      {/* 3D Mockup Section */}
      <section style={{ background: 'var(--bg-secondary)', paddingBottom: '4rem' }}>
        <div className="mockup-container animate-slideUp" style={{ animationDelay: '0.2s' }}>
          <div className="mockup-image-wrapper">
            <img src="/mockup.png" alt="AroiFood Dashboard Mockup" className="mockup-image" />
          </div>
        </div>
      </section>

      {/* How it works Section */}
      <section id="how-it-works" style={{ padding: '6rem 0', background: 'var(--bg-primary)' }}>
        <div className="container">
          <div className="text-center mb-xl">
            <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>เริ่มต้นเปิดร้านง่ายๆ ใน 4 ขั้นตอน</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', maxWidth: '600px', margin: '0 auto' }}>
              คู่มือสำหรับพ่อค้าแม่ค้า ทำตามได้ทันทีหลังเข้าสู่ระบบ ไม่ต้องเก่งไอทีก็ทำได้
            </p>
          </div>

          <div className="grid grid-2 gap-lg" style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <div className="feature-card-premium" style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
              <div style={{ fontSize: '3.5rem', fontWeight: 800, color: 'var(--primary-200)', lineHeight: 1 }}>1</div>
              <div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>เข้าสู่ระบบและตั้งค่าร้าน</h3>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>หลังจากสมัครสมาชิกและเข้าสู่ระบบแล้ว ให้ไปที่เมนู <strong>"ตั้งค่าร้าน"</strong> เพื่อใส่ชื่อร้าน โลโก้ และที่สำคัญที่สุดคือ <strong>"เบอร์พร้อมเพย์"</strong> สำหรับรับเงินตรงจากลูกค้า</p>
              </div>
            </div>

            <div className="feature-card-premium" style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
              <div style={{ fontSize: '3.5rem', fontWeight: 800, color: 'var(--primary-200)', lineHeight: 1 }}>2</div>
              <div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>เพิ่มเมนูอาหาร</h3>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>ไปที่เมนู <strong>"จัดการเมนู"</strong> เพื่อใส่รูปภาพ ชื่ออาหาร และราคา คุณสามารถตั้งค่ารายการไหนให้เป็น "⭐️ เมนูแนะนำ" เพื่อให้ขึ้นโชว์อันดับแรกหน้าร้านได้ด้วย</p>
              </div>
            </div>

            <div className="feature-card-premium" style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
              <div style={{ fontSize: '3.5rem', fontWeight: 800, color: 'var(--primary-200)', lineHeight: 1 }}>3</div>
              <div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>ดาวน์โหลด QR Code</h3>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>กลับมาที่หน้า <strong>"ภาพรวม"</strong> ระบบจะสร้าง QR Code สั่งอาหารของร้านคุณให้อัตโนมัติ สามารถกดดาวน์โหลดหรือสั่งพิมพ์เพื่อนำไปวางไว้ที่โต๊ะได้เลย</p>
              </div>
            </div>

            <div className="feature-card-premium" style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
              <div style={{ fontSize: '3.5rem', fontWeight: 800, color: 'var(--primary-200)', lineHeight: 1 }}>4</div>
              <div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>รอรับออเดอร์สบายๆ</h3>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>เปิดหน้า <strong>"ออเดอร์"</strong> ทิ้งไว้ เมื่อลูกค้าสแกนสั่งอาหารและโอนเงินเสร็จ ระบบจะดังเตือนทันที คุณแค่กดยืนยันแล้วเริ่มทำอาหารได้เลย ไม่ต้องเดินไปจด!</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Table Ordering How-to Section */}
      <section style={{ padding: '6rem 0', background: 'var(--bg-secondary)' }}>
        <div className="container">
          <div className="text-center mb-xl">
            <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>สั่งอาหารแบบรายโต๊ะ 2 รูปแบบ</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', maxWidth: '700px', margin: '0 auto' }}>
              เหมาะสำหรับร้านอาหารที่มีที่นั่ง ลูกค้าสแกน QR Code ที่โต๊ะ สั่งอาหารได้ทันที แม่ค้ารู้ทันทีว่าโต๊ะไหนสั่ง
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', maxWidth: '900px', margin: '0 auto' }}>
            {/* Mode 1: Scan + Pickup */}
            <div className="feature-card-premium" style={{ position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'var(--primary-100)', color: 'var(--primary-700)', padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600 }}>โหมดที่ 1</div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '1.5rem', color: 'var(--primary-600)' }}>
                <Store size={40} /> <ArrowRight size={24} color="var(--text-tertiary)" /> <Smartphone size={40} /> <ArrowRight size={24} color="var(--text-tertiary)" /> <ShoppingBag size={40} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>จ่ายหน้าร้านพร้อมรับของ</h3>
              <div style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <span style={{ background: 'var(--primary-100)', color: 'var(--primary-600)', borderRadius: 'var(--radius-full)', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>1</span>
                  <span>ลูกค้าสแกน QR Code หน้าร้าน</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <span style={{ background: 'var(--primary-100)', color: 'var(--primary-600)', borderRadius: 'var(--radius-full)', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>2</span>
                  <span>เลือกเมนู สั่งอาหาร และชำระเงิน</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <span style={{ background: 'var(--primary-100)', color: 'var(--primary-600)', borderRadius: 'var(--radius-full)', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>3</span>
                  <span>แม่ค้ารู้ว่าโต๊ะไหนสั่ง เริ่มทำอาหาร</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <span style={{ background: 'var(--success-100)', color: 'var(--success-600)', borderRadius: 'var(--radius-full)', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>✓</span>
                  <span><strong>ลูกค้าไปรับอาหารที่เคาน์เตอร์</strong></span>
                </div>
              </div>
              <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', fontSize: '0.8125rem', color: 'var(--text-tertiary)', display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                <Lightbulb size={16} color="var(--warning-500)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>เหมาะกับร้านที่มีเคาน์เตอร์จ่ายอาหาร เช่น ร้านก๋วยเตี๋ยว ร้านข้าวแกง</span>
              </div>
            </div>

            {/* Mode 2: Scan + Serve */}
            <div className="feature-card-premium" style={{ position: 'relative', overflow: 'hidden', border: '2px solid var(--primary-500)' }}>
              <div style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'var(--primary-500)', color: 'white', padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600 }}>โหมดที่ 2</div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '1.5rem', color: 'var(--primary-600)' }}>
                <Table2 size={40} /> <ArrowRight size={24} color="var(--text-tertiary)" /> <Smartphone size={40} /> <ArrowRight size={24} color="var(--text-tertiary)" /> <UtensilsCrossed size={40} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>สแกนที่โต๊ะ + เสิร์ฟถึงโต๊ะ</h3>
              <div style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <span style={{ background: 'var(--primary-100)', color: 'var(--primary-600)', borderRadius: 'var(--radius-full)', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>1</span>
                  <span>ลูกค้าสแกน QR Code ที่โต๊ะ</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <span style={{ background: 'var(--primary-100)', color: 'var(--primary-600)', borderRadius: 'var(--radius-full)', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>2</span>
                  <span>เลือกเมนู สั่งอาหาร และชำระเงิน</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <span style={{ background: 'var(--primary-100)', color: 'var(--primary-600)', borderRadius: 'var(--radius-full)', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>3</span>
                  <span>แม่ค้ารู้ว่าโต๊ะไหนสั่ง เริ่มทำอาหาร</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <span style={{ background: 'var(--success-100)', color: 'var(--success-600)', borderRadius: 'var(--radius-full)', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>✓</span>
                  <span><strong>พนักงานเสิร์ฟอาหารถึงโต๊ะ</strong></span>
                </div>
              </div>
              <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'var(--primary-50)', borderRadius: 'var(--radius-md)', fontSize: '0.8125rem', color: 'var(--primary-700)', display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                <Star size={16} color="var(--primary-500)" fill="currentColor" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>เหมาะกับร้านอาหารตามสั่ง ร้านนั่งทาน ร้านบุฟเฟ่ต์</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section style={{ padding: '6rem 0', background: 'var(--bg-secondary)' }}>
        <div className="container">
          <div className="text-center mb-xl">
            <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>ฟีเจอร์ที่ออกแบบมาเพื่อร้านคุณ</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', maxWidth: '600px', margin: '0 auto' }}>
              ครอบคลุมทุกการจัดการในร้านอาหาร ตั้งแต่ลูกค้านั่งโต๊ะจนถึงเดินออกจากร้าน
            </p>
          </div>

          <div className="grid grid-2 gap-lg" style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <div className="feature-card-premium">
              <div className="feature-icon-wrapper"><Smartphone size={28} /></div>
              <h3>สแกน QR สั่งอาหารทันที</h3>
              <p>ลูกค้าสแกน QR Code ที่โต๊ะหรือหน้าร้าน เพื่อดูเมนูสวยงามและกดสั่งอาหารได้ด้วยตัวเอง โดยไม่ต้องโหลดแอปพลิเคชันใดๆ ลดภาระพนักงานรับออเดอร์</p>
            </div>

            <div className="feature-card-premium">
              <div className="feature-icon-wrapper"><CreditCard size={28} /></div>
              <h3>ชำระเงินผ่าน PromptPay อัตโนมัติ</h3>
              <p>ระบบสร้าง QR Code พร้อมเพย์ตามยอดบิลเป๊ะๆ ลูกค้าจ่ายปุ๊บ ระบบยืนยันสลิปให้อัตโนมัติ ป้องกันการโอนผิดหรือการโกงสลิป เงินเข้าบัญชีร้าน 100%</p>
            </div>

            <div className="feature-card-premium">
              <div className="feature-icon-wrapper"><Ticket size={28} /></div>
              <h3>ระบบเรียกคิวอัจฉริยะแบบ Real-time</h3>
              <p>ลูกค้าทราบคิวของตนเองผ่านมือถือทันทีหลังสั่งอาหาร ไม่ต้องยืนออหน้าร้าน เมื่ออาหารเสร็จ ระบบจะแจ้งเตือนให้ลูกค้ามารับได้เลย</p>
            </div>

            <div className="feature-card-premium">
              <div className="feature-icon-wrapper"><LayoutDashboard size={28} /></div>
              <h3>Dashboard จัดการร้านครบวงจร</h3>
              <p>รองรับการใช้งานบน iPad, Tablet และ Computer ดูออเดอร์เรียลไทม์ จัดการเมนู ดูยอดขาย และแก้ไขข้อมูลร้านได้อย่างง่ายดาย</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section style={{ padding: '6rem 0', background: 'var(--bg-secondary)' }}>
        <div className="container text-center">
          <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>ราคาที่ทุกคนเข้าถึงได้</h2>
          <p className="mb-xl" style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', maxWidth: '600px', margin: '0 auto 3rem' }}>
            เราเชื่อว่าซอฟต์แวร์ที่ดีไม่จำเป็นต้องแพง ไม่มีหัก GP ไม่มีค่าธรรมเนียมแอบแฝง ชำระผ่าน Stripe ใช้งานได้ทันที
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', maxWidth: '720px', margin: '0 auto' }}>
            {/* แพ็กเกจรายเดือน */}
            <div className="price-card-premium" style={{ position: 'relative' }}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>รายเดือน</h3>
              <div style={{ fontSize: '3.5rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1, marginBottom: '0.25rem' }}>
                ฿69
              </div>
              <div style={{ fontSize: '1rem', color: 'var(--text-tertiary)', fontWeight: 500, marginBottom: '2rem' }}>/ เดือน (30 วัน)</div>

              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem 0', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><CheckCircle2 size={18} color="var(--success-500)" /> <span>ออเดอร์ & เมนู <b>ไม่จำกัด</b></span></li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><CheckCircle2 size={18} color="var(--success-500)" /> <span>PromptPay QR อัตโนมัติ</span></li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><CheckCircle2 size={18} color="var(--success-500)" /> <span>Dashboard & ระบบเรียกคิว</span></li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><CheckCircle2 size={18} color="var(--success-500)" /> <span>ระบบสั่งอาหารรายโต๊ะ + QR โต๊ะ</span></li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><CheckCircle2 size={18} color="var(--success-500)" /> <span>Support ตลอดอายุใช้งาน</span></li>
              </ul>

              <Link href="/register" className="btn btn-secondary btn-lg btn-full" style={{ fontSize: '1rem' }}>
                เริ่มต้นใช้งานฟรี 7 วัน
              </Link>
            </div>

            {/* แพ็กเกจรายปี */}
            <div className="price-card-premium" style={{ position: 'relative', border: '2px solid var(--primary-500)' }}>
              <div className="price-badge">ประหยัดสุด</div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>รายปี</h3>
              <div style={{ fontSize: '3.5rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1, marginBottom: '0.25rem' }}>
                ฿690
              </div>
              <div style={{ fontSize: '1rem', color: 'var(--text-tertiary)', fontWeight: 500, marginBottom: '0.5rem' }}>/ ปี (365 วัน)</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--success-600)', fontWeight: 600, marginBottom: '1.5rem' }}>
                ประหยัด ฿138 เทียบกับรายเดือน
              </div>

              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem 0', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><CheckCircle2 size={18} color="var(--success-500)" /> <span>ออเดอร์ & เมนู <b>ไม่จำกัด</b></span></li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><CheckCircle2 size={18} color="var(--success-500)" /> <span>PromptPay QR อัตโนมัติ</span></li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><CheckCircle2 size={18} color="var(--success-500)" /> <span>Dashboard & ระบบเรียกคิว</span></li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><CheckCircle2 size={18} color="var(--success-500)" /> <span>ระบบสั่งอาหารรายโต๊ะ + QR โต๊ะ</span></li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><CheckCircle2 size={18} color="var(--success-500)" /> <span>Support ตลอดอายุใช้งาน</span></li>
              </ul>

              <Link href="/register" className="btn btn-primary btn-lg btn-full" style={{ fontSize: '1rem' }}>
                เริ่มต้นใช้งานฟรี 7 วัน
              </Link>
            </div>
          </div>

          <p style={{ marginTop: '2rem', fontSize: '0.875rem', color: 'var(--text-tertiary)' }}>
            ชำระเงินปลอดภัยผ่าน Stripe (PromptPay / บัตรเครดิต) — ใช้งานได้ทันทีหลังชำระเงินสำเร็จ ไม่ต้องรออนุมัติ
          </p>
        </div>
      </section>

      {/* Premium Footer */}
      <footer className="premium-footer">
        <div className="footer-grid">
          <div className="footer-col">
            <Link href="/" style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem' }}>
              <img src="/Logo.png" alt="AroiFood Logo" style={{ height: '60px', width: 'auto' }} />
            </Link>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.6, maxWidth: '300px' }}>
              AroiFood แพลตฟอร์มบริหารจัดการร้านอาหารยุคใหม่ ช่วยเพิ่มยอดขาย ลดต้นทุน และยกระดับประสบการณ์ของลูกค้าอย่างแท้จริง
            </p>
          </div>

          <div className="footer-col">
            <h4>บริการของเรา</h4>
            <ul className="footer-links">
              <li><Link href="#">ระบบสั่งอาหารด้วย QR</Link></li>
              <li><Link href="#">ระบบจัดการคิว</Link></li>
              <li><Link href="#">ระบบชำระเงิน</Link></li>
              <li><Link href="#">ราคาและแพ็กเกจ</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>ช่วยเหลือ</h4>
            <ul className="footer-links">
              <li><Link href="/blog">บทความและเทคนิค (Blog)</Link></li>
              <li><Link href="#">ศูนย์ช่วยเหลือ (Help Center)</Link></li>
              <li><Link href="#">คู่มือการใช้งาน</Link></li>
              <li><Link href="#">ติดต่อแอดมิน</Link></li>
              <li><Link href="#">คำถามที่พบบ่อย (FAQ)</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>บริษัท</h4>
            <ul className="footer-links">
              <li><Link href="#">เกี่ยวกับเรา</Link></li>
              <li><Link href="/terms">ข้อตกลงการใช้งาน</Link></li>
              <li><Link href="/privacy">นโยบายความเป็นส่วนตัว</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div>© {new Date().getFullYear()} AroiFood. All rights reserved.</div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <Link href="#">Facebook</Link>
            <Link href="#">LINE Official</Link>
            <Link href="#">Twitter</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
