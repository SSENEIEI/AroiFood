const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const COMPRESS_TARGET_BYTES = 2 * 1024 * 1024;
const MAX_DIMENSION = 1800;
const SUPPORTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('ไม่สามารถอ่านรูปภาพนี้ได้'));
    };
    img.src = url;
  });
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('ไม่สามารถบีบอัดรูปภาพได้'));
    }, type, quality);
  });
}

function getCompressedName(file, type) {
  const ext = type === 'image/jpeg' ? 'jpg' : 'webp';
  const base = file.name.replace(/\.[^.]+$/, '') || 'upload';
  return `${base}.${ext}`;
}

export async function prepareImageForUpload(file) {
  if (!file) return null;

  if (!SUPPORTED_TYPES.includes(file.type)) {
    throw new Error('รองรับเฉพาะไฟล์ภาพ JPEG, PNG, WebP หรือ GIF');
  }

  if (file.size <= COMPRESS_TARGET_BYTES) {
    return file;
  }

  if (file.type === 'image/gif') {
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new Error('ไฟล์ GIF ต้องมีขนาดไม่เกิน 4MB');
    }
    return file;
  }

  const img = await loadImage(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));

  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const outputType = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp';
  let quality = 0.82;
  let blob = await canvasToBlob(canvas, outputType, quality);

  while (blob.size > MAX_UPLOAD_BYTES && quality > 0.45) {
    quality -= 0.1;
    blob = await canvasToBlob(canvas, outputType, quality);
  }

  if (blob.size > MAX_UPLOAD_BYTES) {
    throw new Error('รูปภาพใหญ่เกินไป กรุณาเลือกรูปที่เล็กกว่า 4MB');
  }

  return new File([blob], getCompressedName(file, outputType), {
    type: outputType,
    lastModified: Date.now(),
  });
}
