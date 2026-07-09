import { notFound } from 'next/navigation';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import { blogPosts } from '@/lib/blogData';
import { Calendar, ArrowLeft, Share2 } from 'lucide-react';

// Dynamic SEO Metadata for each blog post
export async function generateMetadata({ params }) {
  // Await params for Next 15 compatibility, but fallback safely
  const resolvedParams = await params;
  const slug = resolvedParams?.slug;
  const post = blogPosts.find((p) => p.slug === slug);
  
  if (!post) {
    return { title: 'ไม่พบบทความ - AroiFood' };
  }

  return {
    title: `${post.title} - AroiFood`,
    description: post.excerpt,
    keywords: post.keywords.join(', '),
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      publishedTime: post.date,
      authors: ['AroiFood'],
    },
  };
}

export default async function BlogPostPage({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug;
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) {
    notFound();
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Blog Article Header */}
      <div style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container" style={{ padding: '3rem 1.5rem', maxWidth: '800px', margin: '0 auto' }}>
          <Link href="/blog" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-tertiary)', fontWeight: 600, textDecoration: 'none', marginBottom: '2rem', fontSize: '0.9375rem' }}>
            <ArrowLeft size={16} /> กลับไปหน้าบทความ
          </Link>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <span style={{ color: 'var(--primary-700)', fontWeight: 600, background: 'var(--primary-100)', padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)', fontSize: '0.875rem' }}>
              {post.category}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-tertiary)', fontSize: '0.875rem' }}>
              <Calendar size={14} /> {new Date(post.date).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          </div>

          <h1 style={{ fontSize: '2.5rem', color: 'var(--text-primary)', lineHeight: 1.4, marginBottom: '1.5rem' }}>
            {post.title}
          </h1>
          
          <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            {post.excerpt}
          </p>
        </div>
      </div>

      {/* Blog Content */}
      <div className="container" style={{ padding: '4rem 1.5rem', maxWidth: '800px', margin: '0 auto' }}>
        <article className="prose" style={{ 
          fontSize: '1.125rem', 
          lineHeight: 1.8, 
          color: 'var(--text-secondary)'
        }}>
          <ReactMarkdown
            components={{
              h2: ({node, ...props}) => <h2 style={{ fontSize: '2rem', color: 'var(--text-primary)', marginTop: '2.5rem', marginBottom: '1rem' }} {...props} />,
              h3: ({node, ...props}) => <h3 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', marginTop: '2rem', marginBottom: '1rem' }} {...props} />,
              p: ({node, ...props}) => <p style={{ marginBottom: '1.5rem' }} {...props} />,
              ul: ({node, ...props}) => <ul style={{ marginBottom: '1.5rem', paddingLeft: '1.5rem' }} {...props} />,
              li: ({node, ...props}) => <li style={{ marginBottom: '0.5rem' }} {...props} />,
              strong: ({node, ...props}) => <strong style={{ color: 'var(--text-primary)', fontWeight: 600 }} {...props} />,
            }}
          >
            {post.content}
          </ReactMarkdown>
        </article>

        {/* Share Button (Mock) */}
        <div style={{ marginTop: '4rem', paddingTop: '2rem', borderTop: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>แชร์บทความนี้:</span>
          <button className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Share2 size={16} /> คัดลอกลิงก์
          </button>
        </div>
      </div>

      {/* CTA Section */}
      <div style={{ background: 'var(--bg-secondary)', padding: '6rem 0' }}>
        <div className="container">
          <div style={{ background: 'linear-gradient(135deg, var(--primary-600), var(--primary-800))', borderRadius: 'var(--radius-lg)', padding: '4rem 2rem', textAlign: 'center', color: 'white' }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '1rem', color: 'white' }}>จัดการร้านอาหารให้ง่ายขึ้นด้วย AroiFood</h2>
            <p style={{ fontSize: '1.125rem', marginBottom: '2rem', maxWidth: '600px', margin: '0 auto 2rem', opacity: 0.9 }}>
              ลดความวุ่นวายหน้าร้าน เพิ่มความสะดวกให้ลูกค้า ลองใช้ระบบสั่งอาหาร QR Code ที่ดีที่สุด
            </p>
            <Link href="/register" className="btn btn-primary btn-lg" style={{ background: 'white', color: 'var(--primary-700)' }}>
              ทดลองใช้งานฟรี 7 วัน
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
