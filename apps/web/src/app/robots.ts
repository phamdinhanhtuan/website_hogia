import type { MetadataRoute } from 'next';

/** Ứng dụng nội bộ: chặn mọi bot đánh chỉ mục (kèm meta robots noindex,nofollow ở layout gốc). */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', disallow: '/' } };
}
