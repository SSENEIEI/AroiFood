'use client';

import Link from 'next/link';
import { Shield, ArrowLeft } from 'lucide-react';

export default function TermsPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-secondary)' }}>
      {/* Navbar */}
      <nav className="navbar" style={{ padding: '0 1.5rem' }}>
        <div className="navbar-inner" style={{ maxWidth: '1200px', margin: '0 auto', height: '64px' }}>
          <Link href="/" className="navbar-brand" style={{ display: 'flex', alignItems: 'center' }}>
            <img src="/Logo.png" alt="AroiFood Logo" style={{ height: '48px', width: 'auto' }} />
          </Link>
          <Link href="/" className="btn btn-ghost btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <ArrowLeft size={16} /> กลับหน้าหลัก
          </Link>
        </div>
      </nav>

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '3rem 1.5rem' }}>
        <div className="card">
          <div className="card-body" style={{ padding: '3rem' }}>
            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
                <div style={{ background: 'var(--primary-100)', padding: '1rem', borderRadius: 'var(--radius-full)' }}>
                  <Shield size={40} color="var(--primary-600)" />
                </div>
              </div>
              <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>ข้อตกลงการใช้งาน</h1>
              <p style={{ color: 'var(--text-secondary)' }}>
                Terms of Service — มีผลบังคับใช้ตั้งแต่วันที่ 1 มกราคม 2568
              </p>
            </div>

            <div style={{ lineHeight: 1.8, color: 'var(--text-primary)' }}>

              <section style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '2px solid var(--primary-100)' }}>
                  1. คำนิยาม
                </h2>
                <p style={{ marginBottom: '1rem' }}>
                  ในข้อตกลงฉบับนี้ "AroiFood" หรือ "ผู้ให้บริการ" หมายถึงบริษัทผู้พัฒนาและดูแลระบบ AroiFood Platform
                  "ผู้ใช้งาน" หรือ "เจ้าของร้าน" หมายถึงบุคคลหรือนิติบุคคลที่ลงทะเบียนเพื่อใช้บริการบนแพลตฟอร์มนี้
                  "ลูกค้าปลายทาง" หมายถึงผู้บริโภคที่สั่งอาหารผ่าน QR Code ของร้านค้า
                </p>
              </section>

              <section style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '2px solid var(--primary-100)' }}>
                  2. การยอมรับข้อตกลง
                </h2>
                <p style={{ marginBottom: '1rem' }}>
                  การลงทะเบียนสมัครสมาชิก หรือการใช้บริการใดๆ บนแพลตฟอร์ม AroiFood ถือว่าท่านได้อ่านทำความเข้าใจ
                  และตกลงยอมรับข้อกำหนดและเงื่อนไขทั้งหมดในข้อตกลงฉบับนี้แล้ว หากท่านไม่ยอมรับข้อตกลงนี้
                  กรุณาหยุดใช้บริการโดยทันที
                </p>
              </section>

              <section style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '2px solid var(--primary-100)' }}>
                  3. ขอบเขตการให้บริการ
                </h2>
                <p style={{ marginBottom: '1rem' }}>AroiFood ให้บริการแพลตฟอร์มสำหรับ:</p>
                <ul style={{ paddingLeft: '1.5rem', marginBottom: '1rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>ระบบรับสั่งอาหารออนไลน์ผ่าน QR Code</li>
                  <li style={{ marginBottom: '0.5rem' }}>ระบบชำระเงินผ่าน PromptPay พร้อมแนบหลักฐานการโอนเงิน</li>
                  <li style={{ marginBottom: '0.5rem' }}>ระบบจัดการคิวและแจ้งเตือนลูกค้าแบบ Real-time</li>
                  <li style={{ marginBottom: '0.5rem' }}>Dashboard สำหรับจัดการเมนูและดูรายงานยอดขาย</li>
                </ul>
                <p>
                  AroiFood ทำหน้าที่เพียงผู้ให้บริการเทคโนโลยีเท่านั้น ไม่ได้เป็นคู่สัญญาในธุรกรรมการซื้อขายระหว่างเจ้าของร้านและลูกค้าปลายทาง
                </p>
              </section>

              <section style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '2px solid var(--primary-100)' }}>
                  4. การลงทะเบียนและบัญชีผู้ใช้
                </h2>
                <p style={{ marginBottom: '1rem' }}>ผู้ใช้งานรับรองและยืนยันว่า:</p>
                <ul style={{ paddingLeft: '1.5rem', marginBottom: '1rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>ข้อมูลที่ให้ไว้ในการลงทะเบียนเป็นความจริงและถูกต้องครบถ้วน</li>
                  <li style={{ marginBottom: '0.5rem' }}>มีอายุไม่ต่ำกว่า 18 ปีบริบูรณ์ หรือได้รับความยินยอมจากผู้ปกครองตามกฎหมาย</li>
                  <li style={{ marginBottom: '0.5rem' }}>รับผิดชอบในการเก็บรักษารหัสผ่านของตนอย่างปลอดภัย</li>
                  <li style={{ marginBottom: '0.5rem' }}>จะแจ้งให้ผู้ให้บริการทราบทันทีหากพบว่าบัญชีถูกใช้งานโดยไม่ได้รับอนุญาต</li>
                </ul>
                <p>AroiFood ขอสงวนสิทธิ์ในการระงับหรือยกเลิกบัญชีที่พบว่ามีการกระทำทุจริต ปลอมแปลงข้อมูล หรือฝ่าฝืนข้อตกลงนี้</p>
              </section>

              <section style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '2px solid var(--primary-100)' }}>
                  5. ค่าบริการและการชำระเงิน
                </h2>
                <p style={{ marginBottom: '1rem' }}>
                  บริการ AroiFood มีค่าบริการรายเดือนตามอัตราที่ระบุไว้ในแพ็กเกจที่เลือก ผู้ใช้งานยินยอมรับผิดชอบค่าบริการดังกล่าว
                  การไม่ชำระค่าบริการภายในกำหนดเวลา อาจส่งผลให้บัญชีถูกระงับการใช้งานชั่วคราวจนกว่าจะชำระค่าบริการ
                </p>
                <p>AroiFood ขอสงวนสิทธิ์ในการปรับเปลี่ยนอัตราค่าบริการ โดยจะแจ้งให้ผู้ใช้งานทราบล่วงหน้าไม่น้อยกว่า 30 วัน</p>
              </section>

              <section style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '2px solid var(--primary-100)' }}>
                  6. ข้อห้ามและพฤติกรรมต้องห้าม
                </h2>
                <p style={{ marginBottom: '1rem' }}>ผู้ใช้งานตกลงที่จะไม่:</p>
                <ul style={{ paddingLeft: '1.5rem', marginBottom: '1rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>ใช้แพลตฟอร์มเพื่อวัตถุประสงค์ที่ผิดกฎหมาย หรือฉ้อโกง</li>
                  <li style={{ marginBottom: '0.5rem' }}>อัปโหลดหลักฐานการชำระเงิน (สลิป) ปลอมแปลงหรือดัดแปลง</li>
                  <li style={{ marginBottom: '0.5rem' }}>พยายามเจาะระบบ แฮก หรือเข้าถึงข้อมูลของผู้ใช้รายอื่นโดยไม่ได้รับอนุญาต</li>
                  <li style={{ marginBottom: '0.5rem' }}>โพสต์เนื้อหาที่ละเมิดสิทธิ์ของบุคคลอื่น หรือขัดต่อกฎหมายไทย</li>
                  <li style={{ marginBottom: '0.5rem' }}>ส่ง Spam หรือรบกวนผู้ใช้งานรายอื่นในระบบ</li>
                </ul>
                <p>การฝ่าฝืนข้อห้ามข้างต้น อาจนำไปสู่การระงับบัญชีทันทีโดยไม่มีการแจ้งล่วงหน้า และอาจถูกดำเนินคดีตามกฎหมายหากการกระทำนั้นเป็นความผิดทางอาญา</p>
              </section>

              <section style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '2px solid var(--primary-100)' }}>
                  7. ทรัพย์สินทางปัญญา
                </h2>
                <p style={{ marginBottom: '1rem' }}>
                  ซอฟต์แวร์ รหัสโปรแกรม ระบบออกแบบ ชื่อ โลโก้ และองค์ประกอบทั้งหมดของ AroiFood เป็นทรัพย์สินทางปัญญาของผู้ให้บริการ
                  ผู้ใช้งานไม่มีสิทธิ์นำไปทำซ้ำ ดัดแปลง หรือแจกจ่ายโดยไม่ได้รับอนุญาตเป็นลายลักษณ์อักษร
                </p>
              </section>

              <section style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '2px solid var(--primary-100)' }}>
                  8. ข้อจำกัดความรับผิด
                </h2>
                <p style={{ marginBottom: '1rem' }}>
                  AroiFood ให้บริการ "ตามสภาพที่เป็นอยู่" (as-is) และไม่รับประกันว่าบริการจะปราศจากข้อผิดพลาดหรือสามารถใช้งานได้อย่างต่อเนื่อง
                  AroiFood ไม่รับผิดชอบต่อความเสียหายทางตรงหรือทางอ้อมที่เกิดจากการใช้บริการ รวมถึงการสูญเสียรายได้ ข้อมูล หรือกำไร
                </p>
              </section>

              <section style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '2px solid var(--primary-100)' }}>
                  9. การแก้ไขข้อตกลง
                </h2>
                <p>
                  AroiFood ขอสงวนสิทธิ์ในการปรับปรุงข้อตกลงฉบับนี้ได้ตลอดเวลา การแจ้งการเปลี่ยนแปลงจะกระทำผ่านทางอีเมลที่ผู้ใช้งานลงทะเบียนไว้
                  หรือผ่านประกาศในหน้าเว็บไซต์ การใช้บริการต่อเนื่องหลังจากการเปลี่ยนแปลงถือว่าท่านยอมรับข้อตกลงฉบับใหม่แล้ว
                </p>
              </section>

              <section style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '2px solid var(--primary-100)' }}>
                  10. กฎหมายที่ใช้บังคับ
                </h2>
                <p>
                  ข้อตกลงฉบับนี้อยู่ภายใต้การบังคับและตีความตามกฎหมายแห่งราชอาณาจักรไทย ข้อพิพาทใดๆ
                  ที่เกิดจากหรือเกี่ยวเนื่องกับข้อตกลงนี้ให้อยู่ในอำนาจพิจารณาของศาลไทย
                </p>
              </section>

              <div style={{ background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: 'var(--radius-md)', marginTop: '2rem' }}>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  หากมีข้อสงสัยเกี่ยวกับข้อตกลงนี้ กรุณาติดต่อทีมงาน AroiFood ผ่านระบบ Support ในแดชบอร์ด หรือส่งอีเมลมาที่ <strong>phachrphlmikaew500@gmail.com</strong>
                </p>
              </div>

            </div>

            <div style={{ textAlign: 'center', marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid var(--gray-200)' }}>
              <Link href="/register" className="btn btn-primary">
                กลับไปสมัครสมาชิก
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
