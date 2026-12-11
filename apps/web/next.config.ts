import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/** Origin của Backend để cho phép fetch (cùng giá trị mặc định với API_BASE_URL ở src/lib/config.ts). Bản "demo" không gọi Backend. */
function apiOrigin(): string {
  if (process.env.NEXT_PUBLIC_DATA_MODE === "demo") return "";
  try {
    return new URL(process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000/api/v1").origin;
  } catch {
    return "";
  }
}

/**
 * Content-Security-Policy tối thiểu, không cần nonce (giữ được static shell của Next 16):
 * - script/style 'unsafe-inline': Next App Router chèn script/style nội tuyến; bản dev thêm 'unsafe-eval' cho React/HMR.
 * - img data:/blob: — ảnh QR (data URL) và ảnh chứng từ xem trước (object URL); media blob: — luồng camera quét QR.
 * - frame-ancestors 'self': chặn trang khác nhúng ứng dụng (clickjacking nút Duyệt/Xác nhận).
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self' blob:",
  ["connect-src 'self'", apiOrigin(), isDev ? "ws: wss:" : ""].filter(Boolean).join(" "),
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const SECURITY_HEADERS = [
  /** Ứng dụng nội bộ: không cho máy tìm kiếm lập chỉ mục, kể cả file tĩnh (bổ sung cho meta robots). */
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
  { key: "Content-Security-Policy", value: csp },
  /** Trình duyệt cũ không hiểu frame-ancestors. */
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "same-origin" },
  /** Camera chỉ cho chính ứng dụng (quét QR, chụp chứng từ); không dùng micro/vị trí. */
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  // `next build` chỉ kiểm kiểu mã chạy thật; file *.spec.ts (đối chiếu với rule của apps/api, cần thư viện NestJS)
  // do `npm run typecheck` và Jest kiểm. Nhờ vậy bản deploy chỉ cần cài thư viện của web.
  typescript: { tsconfigPath: "tsconfig.build.json" },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  /** Trang gốc → màn đăng nhập (màn đăng nhập tự chuyển về trang của vai trò nếu đã có phiên). */
  async redirects() {
    return [{ source: "/", destination: "/login", permanent: false }];
  },
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
};

export default nextConfig;
