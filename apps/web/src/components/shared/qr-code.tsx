'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { cn } from '@/lib/cn';

/**
 * Ảnh mã QR (thư viện `qrcode`). Màu đen/trắng mặc định của thư viện — bắt buộc để máy quét
 * và máy in nhiệt đọc được, không phải màu giao diện.
 */
export function QrCode({ value, size = 120, className }: { value: string; size?: number; className?: string }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(value, { margin: 1, width: size * 2, errorCorrectionLevel: 'M' }).then((url) => alive && setSrc(url));
    return () => {
      alive = false;
    };
  }, [value, size]);
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element -- data URL sinh tại chỗ, không qua next/image
    <img src={src} width={size} height={size} alt={`Mã QR ${value}`} className={cn('block', className)} />
  ) : (
    <span aria-hidden className={cn('block animate-pulse rounded-sm bg-surface-muted', className)} style={{ width: size, height: size }} />
  );
}
