import Link from 'next/link';
import { blogPosts } from '@/lib/blogData';
import { Calendar, ChevronRight, BookOpen } from 'lucide-react';

export const metadata = {
  title: 'บทความและเทคนิคการจัดการร้านอาหาร - AroiFood',
  description: 'รวมเคล็ดลับ วิธีลดต้นทุน และเทคนิคการเพิ่มยอดขายสำหรับร้านอาหารยุคใหม่ ด้วยระบบสั่งอาหาร QR Code',
  keywords: 'บทความร้านอาหาร, จัดการร้านอาหาร, ระบบสั่งอาหาร, ลดต้นทุนร้านอาหาร',
};

export default function BlogIndexPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-secondary)', paddingBottom: '6rem' }}>
      {/* Blog Header */}
      <div style={{ 
        background: 'linear-gradient(135deg, var(--primary-600), var(--primary-800))',
        color: 'white',
        padding: '6rem 1.5rem 4rem 1.5rem',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.2)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-full)', fontSize: '0.875rem', fontWeight: 600, marginBottom: '1.5rem' }}>
            <BookOpen size={16} /> เคล็ดลับสำหรับเจ้าของร้าน
          </div>
          <h1 style={{ fontSize: '3rem', marginBottom: '1rem', color: 'white' }}>
            บทความและเทคนิคการจัดการร้านอาหาร
          </h1>
          <p style={{ fontSize: '1.125rem', opacity: 0.9, lineHeight: 1.6 }}>
            รวมทุกเทคนิคที่คุณต้องรู้ เพื่อเพิ่มยอดขาย ลดต้นทุน และยกระดับร้านอาหารของคุณสู่ยุคดิจิทัล
          </p>
        </div>
      </div>

      {/* Blog Grid */}
      <div className="container" style={{ marginTop: '-2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
          {blogPosts.map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`} style={{ textDecoration: 'none' }}>
              <div className="feature-card-premium" style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: '0', overflow: 'hidden', transition: 'transform 0.2s, box-shadow 0.2s', cursor: 'pointer' }}>
                {/* Cover Image Placeholder - Using a gradient since we don't have real images yet */}
                <div style={{ height: '200px', background: 'linear-gradient(135deg, var(--primary-100), var(--primary-200))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                   <BookOpen size={48} color="var(--primary-400)" />
                </div>
                
                <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem', fontSize: '0.8125rem' }}>
                    <span style={{ color: 'var(--primary-600)', fontWeight: 600, background: 'var(--primary-50)', padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)' }}>
                      {post.category}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-tertiary)' }}>
                      <Calendar size={14} /> {new Date(post.date).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  
                  <h2 style={{ fontSize: '1.25rem', marginBottom: '0.75rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
                    {post.title}
                  </h2>
                  
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.6, marginBottom: '1.5rem', flex: 1 }}>
                    {post.excerpt}
                  </p>
                  
                  <div style={{ display: 'flex', alignItems: 'center', color: 'var(--primary-600)', fontWeight: 600, fontSize: '0.9375rem', marginTop: 'auto' }}>
                    อ่านเพิ่มเติม <ChevronRight size={18} />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
      
      {/* CTA Section */}
      <div className="container" style={{ marginTop: '6rem' }}>
        <div style={{ background: 'var(--primary-50)', borderRadius: 'var(--radius-lg)', padding: '3rem 2rem', textAlign: 'center', border: '1px solid var(--primary-100)' }}>
          <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>พร้อมเปลี่ยนร้านของคุณให้เป็นร้านอาหารยุคใหม่หรือยัง?</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', marginBottom: '2rem', maxWidth: '600px', margin: '0 auto 2rem' }}>
            ทดลองใช้งาน AroiFood ฟรี 7 วัน ไม่มีข้อผูกมัด สมัครปุ๊บ ใช้งานได้ทันที
          </p>
          <Link href="/register" className="btn btn-primary btn-lg">
            เริ่มต้นใช้งานฟรี
          </Link>
        </div>
      </div>
    </div>
  );
}
