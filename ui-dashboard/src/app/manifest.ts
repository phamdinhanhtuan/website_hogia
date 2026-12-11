import type { MetadataRoute } from "next";

/** WBS 1.1: manifest PWA để cài lên màn hình chính Tablet Android/iOS. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HOGIA WMS: Kho Nguyên liệu Dược phẩm",
    short_name: "HOGIA WMS",
    description: "Quản lý kho nguyên liệu & sản xuất dược phẩm chuẩn GSP/GMP",
    lang: "vi",
    start_url: "/",
    display: "standalone",
    orientation: "any",
    // Manifest không đọc được biến CSS: 2 giá trị dưới phải trùng tokens.css (--color-bg, --color-primary-900).
    background_color: "#FAFAFA",
    theme_color: "#0A0A0A",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
