export async function compressImage(file: File, maxDimension = 1920, quality = 0.8): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not supported');
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => canvas.toBlob(
    blob => blob ? resolve(blob) : reject(new Error('Image compression failed')), 'image/jpeg', quality,
  ));
}

/** Request a presigned upload URL from backend; never expose storage credentials in browser. */
export async function uploadCompressedImage(file: File, apiUrl: string, token?: string) {
  const blob = await compressImage(file);
  const response = await fetch(`${apiUrl}/uploads/presign`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify({ contentType: 'image/jpeg', size: blob.size }),
  });
  if (!response.ok) throw new Error('Could not obtain upload URL');
  const { uploadUrl, fileKey } = await response.json();
  const upload = await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': 'image/jpeg' }, body: blob });
  if (!upload.ok) throw new Error('Image upload failed');
  return { fileKey, size: blob.size };
}
