import type { MetadataRoute } from "next";

/** Ứng dụng nội bộ: chặn toàn bộ crawler. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
