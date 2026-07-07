export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getDatabaseUpload } from '@/lib/upload-storage';

export async function GET(request, { params }) {
  try {
    const { uploadId } = await params;

    if (!uploadId) {
      return NextResponse.json({ error: 'ไม่พบไฟล์' }, { status: 404 });
    }

    const upload = await getDatabaseUpload(uploadId);

    if (!upload) {
      return NextResponse.json({ error: 'ไม่พบไฟล์' }, { status: 404 });
    }

    return new NextResponse(upload.data, {
      headers: {
        'Content-Type': upload.content_type,
        'Content-Length': String(upload.file_size),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Disposition': `inline; filename="${encodeURIComponent(upload.file_name)}"`,
      },
    });
  } catch (error) {
    console.error('Get upload error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการโหลดไฟล์' }, { status: 500 });
  }
}
