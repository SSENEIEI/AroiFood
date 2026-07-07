'use client';

import Link from 'next/link';
import { Lock, ArrowLeft } from 'lucide-react';

export default function PrivacyPage() {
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
                  <Lock size={40} color="var(--primary-600)" />
                </div>
              </div>
              <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>นโยบายความเป็นส่วนตัว</h1>
              <p style={{ color: 'var(--text-secondary)' }}>
                Privacy Policy — มีผลบังคับใช้ตั้งแต่วันที่ 1 มกราคม 2568
              </p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.5rem' }}>
                AroiFood ให้ความสำคัญกับความเป็นส่วนตัวของท่านอย่างสูงสุด นโยบายฉบับนี้อธิบายว่าเราเก็บรวบรวม
                ใช้ และปกป้องข้อมูลส่วนบุคคลของท่านอย่างไร ภายใต้พระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)
              </p>
            </div>

            <div style={{ lineHeight: 1.8, color: 'var(--text-primary)' }}>

              <section style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '2px solid var(--primary-100)' }}>
                  1. ข้อมูลที่เราเก็บรวบรวม
                </h2>
                <p style={{ marginBottom: '1rem' }}>AroiFood เก็บรวบรวมข้อมูลส่วนบุคคลดังต่อไปนี้:</p>
                
                <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>1.1 ข้อมูลที่ท่านให้โดยตรง</h3>
                <ul style={{ paddingLeft: '1.5rem', marginBottom: '1rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>ชื่อ-นามสกุล และที่อยู่อีเมล</li>
                  <li style={{ marginBottom: '0.5rem' }}>เบอร์โทรศัพท์ (หากมีการกรอก)</li>
                  <li style={{ marginBottom: '0.5rem' }}>ข้อมูลร้านค้า เช่น ชื่อร้าน คำอธิบาย รูปภาพ เมนูอาหาร</li>
                  <li style={{ marginBottom: '0.5rem' }}>เบอร์พร้อมเพย์และชื่อบัญชีธนาคาร</li>
                  <li style={{ marginBottom: '0.5rem' }}>รูปภาพสลิปการชำระเงินที่อัปโหลดเข้าระบบ</li>
                </ul>

                <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>1.2 ข้อมูลที่ระบบเก็บอัตโนมัติ</h3>
                <ul style={{ paddingLeft: '1.5rem', marginBottom: '1rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>ข้อมูลการเข้าสู่ระบบ (IP Address, วันเวลา, เบราว์เซอร์ที่ใช้)</li>
                  <li style={{ marginBottom: '0.5rem' }}>ข้อมูลการใช้งานฟีเจอร์ต่างๆ ในแพลตฟอร์ม</li>
                  <li style={{ marginBottom: '0.5rem' }}>ข้อมูลออเดอร์ รายการอาหาร และยอดขาย</li>
                  <li style={{ marginBottom: '0.5rem' }}>Cookie และ Session สำหรับการยืนยันตัวตน</li>
                </ul>
              </section>

              <section style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '2px solid var(--primary-100)' }}>
                  2. วัตถุประสงค์ในการใช้ข้อมูล
                </h2>
                <p style={{ marginBottom: '1rem' }}>เราใช้ข้อมูลที่เก็บรวบรวมเพื่อ:</p>
                <ul style={{ paddingLeft: '1.5rem', marginBottom: '1rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>ให้บริการแพลตฟอร์ม AroiFood แก่ท่านตามที่ตกลงกันไว้</li>
                  <li style={{ marginBottom: '0.5rem' }}>ยืนยันตัวตนและรักษาความปลอดภัยของบัญชี</li>
                  <li style={{ marginBottom: '0.5rem' }}>ประมวลผลธุรกรรมการชำระเงินค่าบริการ</li>
                  <li style={{ marginBottom: '0.5rem' }}>แจ้งเตือนและส่งข้อมูลสำคัญที่เกี่ยวกับการใช้บริการ</li>
                  <li style={{ marginBottom: '0.5rem' }}><strong>วิเคราะห์และพัฒนาปรับปรุงระบบ</strong>เพื่อให้บริการที่ดียิ่งขึ้นในอนาคต</li>
                  <li style={{ marginBottom: '0.5rem' }}>จัดทำสถิติภาพรวมการใช้งาน (ในรูปแบบที่ไม่ระบุตัวตน)</li>
                  <li style={{ marginBottom: '0.5rem' }}>ปฏิบัติตามข้อกำหนดทางกฎหมายที่เกี่ยวข้อง</li>
                </ul>
              </section>

              <section style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '2px solid var(--primary-100)' }}>
                  3. ฐานทางกฎหมายในการประมวลผลข้อมูล (ตาม PDPA)
                </h2>
                <p style={{ marginBottom: '1rem' }}>AroiFood ประมวลผลข้อมูลส่วนบุคคลของท่านภายใต้ฐานกฎหมายดังนี้:</p>
                <ul style={{ paddingLeft: '1.5rem', marginBottom: '1rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}><strong>ความยินยอม (Consent):</strong> การพัฒนาระบบและวิเคราะห์ข้อมูลเพื่อปรับปรุงบริการ</li>
                  <li style={{ marginBottom: '0.5rem' }}><strong>การปฏิบัติตามสัญญา (Contract):</strong> การให้บริการแพลตฟอร์มตามที่ตกลง</li>
                  <li style={{ marginBottom: '0.5rem' }}><strong>ผลประโยชน์อันชอบธรรม (Legitimate Interest):</strong> การรักษาความปลอดภัยของระบบ</li>
                  <li style={{ marginBottom: '0.5rem' }}><strong>ข้อกำหนดทางกฎหมาย (Legal Obligation):</strong> การปฏิบัติตามกฎหมายที่เกี่ยวข้อง</li>
                </ul>
              </section>

              <section style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '2px solid var(--primary-100)' }}>
                  4. การเปิดเผยข้อมูลแก่บุคคลภายนอก
                </h2>
                <p style={{ marginBottom: '1rem' }}>
                  AroiFood <strong>ไม่จำหน่าย ไม่แลกเปลี่ยน</strong> ข้อมูลส่วนบุคคลของท่านแก่บุคคลภายนอก
                  เพื่อวัตถุประสงค์ทางการตลาดโดยไม่ได้รับความยินยอม อย่างไรก็ตาม เราอาจเปิดเผยข้อมูลในกรณีต่อไปนี้:
                </p>
                <ul style={{ paddingLeft: '1.5rem', marginBottom: '1rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>เพื่อปฏิบัติตามคำสั่งศาล หมายเรียก หรือข้อกำหนดทางกฎหมาย</li>
                  <li style={{ marginBottom: '0.5rem' }}>แก่ผู้ให้บริการ Cloud Storage, Server ที่ AroiFood ใช้งาน ซึ่งผูกพันด้วยข้อตกลงรักษาความลับ</li>
                  <li style={{ marginBottom: '0.5rem' }}>เพื่อปกป้องสิทธิ์ ทรัพย์สิน หรือความปลอดภัยของ AroiFood และผู้ใช้งาน</li>
                </ul>
              </section>

              <section style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '2px solid var(--primary-100)' }}>
                  5. ระยะเวลาการเก็บรักษาข้อมูล
                </h2>
                <p style={{ marginBottom: '1rem' }}>
                  AroiFood จะเก็บรักษาข้อมูลส่วนบุคคลของท่านตราบเท่าที่จำเป็นสำหรับวัตถุประสงค์ที่ระบุไว้ในนโยบายนี้
                  หรือตามที่กฎหมายกำหนด ซึ่งโดยทั่วไปไม่เกิน 3 ปีนับจากวันที่ยกเลิกบัญชี เว้นแต่มีเหตุผลทางกฎหมายที่จำเป็นต้องเก็บนานกว่านั้น
                </p>
              </section>

              <section style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '2px solid var(--primary-100)' }}>
                  6. สิทธิ์ของเจ้าของข้อมูล (ตาม PDPA)
                </h2>
                <p style={{ marginBottom: '1rem' }}>ท่านมีสิทธิ์ตามกฎหมาย PDPA ดังนี้:</p>
                <ul style={{ paddingLeft: '1.5rem', marginBottom: '1rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}><strong>สิทธิ์ในการเข้าถึง:</strong> ขอดูข้อมูลส่วนบุคคลที่เราเก็บไว้</li>
                  <li style={{ marginBottom: '0.5rem' }}><strong>สิทธิ์ในการแก้ไข:</strong> ขอแก้ไขข้อมูลที่ไม่ถูกต้อง</li>
                  <li style={{ marginBottom: '0.5rem' }}><strong>สิทธิ์ในการลบ:</strong> ขอลบข้อมูลในกรณีที่ไม่จำเป็น</li>
                  <li style={{ marginBottom: '0.5rem' }}><strong>สิทธิ์ในการถอนความยินยอม:</strong> ถอนความยินยอมเมื่อใดก็ได้</li>
                  <li style={{ marginBottom: '0.5rem' }}><strong>สิทธิ์ในการส่งต่อข้อมูล:</strong> ขอรับข้อมูลในรูปแบบที่ใช้งานได้ทั่วไป</li>
                  <li style={{ marginBottom: '0.5rem' }}><strong>สิทธิ์ในการคัดค้าน:</strong> คัดค้านการประมวลผลในบางกรณี</li>
                </ul>
                <p>ติดต่อขอใช้สิทธิ์ได้ที่ <strong>phachrphlmikaew500@gmail.com</strong> เราจะดำเนินการภายใน 30 วัน</p>
              </section>

              <section style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '2px solid var(--primary-100)' }}>
                  7. ความปลอดภัยของข้อมูล
                </h2>
                <p>
                  AroiFood ใช้มาตรการรักษาความปลอดภัยทางเทคนิคที่เหมาะสม เช่น การเข้ารหัสรหัสผ่าน (Bcrypt),
                  การเชื่อมต่อผ่าน HTTPS, และการจำกัดสิทธิ์การเข้าถึงข้อมูล อย่างไรก็ตาม
                  ไม่มีระบบใดที่ปลอดภัย 100% เราจึงขอให้ท่านดูแลรักษารหัสผ่านของตนเองอย่างเคร่งครัดด้วย
                </p>
              </section>

              <section style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '2px solid var(--primary-100)' }}>
                  8. การใช้ Cookie
                </h2>
                <p>
                  AroiFood ใช้ Cookie เพื่อรักษาสถานะการเข้าสู่ระบบ (Session) และปรับปรุงประสบการณ์การใช้งาน
                  ท่านสามารถปิดการใช้ Cookie ได้ผ่านการตั้งค่าเบราว์เซอร์ แต่อาจส่งผลให้บางฟังก์ชันไม่ทำงานตามปกติ
                </p>
              </section>

              <section style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '2px solid var(--primary-100)' }}>
                  9. การเปลี่ยนแปลงนโยบาย
                </h2>
                <p>
                  AroiFood ขอสงวนสิทธิ์ในการปรับปรุงนโยบายนี้ได้ตลอดเวลา โดยจะแจ้งให้ทราบผ่านอีเมลหรือประกาศในระบบ
                  การใช้บริการต่อเนื่องหลังจากนโยบายมีการเปลี่ยนแปลง ถือว่าท่านยอมรับนโยบายฉบับใหม่แล้ว
                </p>
              </section>

              <div style={{ background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: 'var(--radius-md)', marginTop: '2rem' }}>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  <strong>ผู้ควบคุมข้อมูลส่วนบุคคล:</strong> AroiFood Platform<br />
                  <strong>ช่องทางติดต่อ DPO:</strong> phachrphlmikaew500@gmail.com<br />
                  หรือผ่านระบบ Support ใน Dashboard ของท่าน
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
