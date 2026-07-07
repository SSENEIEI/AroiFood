export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { generateFileName } from '@/lib/utils';

/**
 * POST /api/upload — อัปโหลดรูปภาพ (เมนู/โลโก้)
 */
export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const type = formData.get('type') || 'menus'; // 'menus' or 'slips'

    if (!file) {
      return NextResponse.json({ error: 'ไม่มีไฟล์ที่อัปโหลด' }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'รองรับเฉพาะไฟล์ภาพ (JPEG, PNG, WebP, GIF)' },
        { status: 400 }
      );
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'ขนาดไฟล์ต้องไม่เกิน 5MB' },
        { status: 400 }
      );
    }

    const fileName = generateFileName(file.name);

    // อัปโหลดไปยัง Vercel Blob โดยจัดเก็บแยกตาม type
    const blob = await put(`${type}/${fileName}`, file, {
      access: 'public',
    });

    return NextResponse.json({
      success: true,
      data: { url: blob.url, fileName },
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการอัปโหลด' }, { status: 500 });
  }
}
