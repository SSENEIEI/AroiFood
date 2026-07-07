export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { UploadError, uploadImageFile } from '@/lib/upload-storage';

/**
 * POST /api/upload — อัปโหลดรูปภาพ (เมนู/โลโก้)
 */
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file');
    const type = formData.get('type') || 'menus'; // 'menus' or 'slips'

    const uploaded = await uploadImageFile(file, type);

    return NextResponse.json({
      success: true,
      data: uploaded,
    });
  } catch (error) {
    console.error('Upload error:', error);

    if (error instanceof UploadError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการอัปโหลด' }, { status: 500 });
  }
}
