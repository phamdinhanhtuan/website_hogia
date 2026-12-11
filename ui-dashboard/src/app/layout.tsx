import type { Metadata, Viewport } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

// Inter có subset tiếng Việt (Geist mặc định của template không có dấu tiếng Việt đầy đủ).
const inter = Inter({ variable: "--font-inter", subsets: ["latin", "vietnamese"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "HOGIA WMS", template: "%s · HOGIA WMS" },
  description: "Quản lý Kho Nguyên liệu & Sản xuất Dược phẩm (GSP/GMP), bản giao diện demo",
  applicationName: "HOGIA WMS",
  // Ứng dụng nội bộ sau đăng nhập: không cho máy tìm kiếm lập chỉ mục.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const DENSITY_SCRIPT =
  "document.documentElement.dataset.density = matchMedia('(pointer: coarse)').matches ? 'touch' : 'compact';";

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" suppressHydrationWarning className={`${inter.variable} ${geistMono.variable}`}>
      {/* Biến font đặt trên <html> vì globals.css áp font-sans ở thẻ html (bản gốc đặt ở body → rơi về serif) */}
      <head>
        {/* Mật độ giao diện theo thiết bị, chạy trước khi vẽ để không nhảy bố cục: cảm ứng (Tablet) → "touch", chuột (PC) → "compact" */}
        <script dangerouslySetInnerHTML={{ __html: DENSITY_SCRIPT }} />
      </head>
      <body className="antialiased">
        <ThemeProvider attribute="class" forcedTheme="light" enableSystem={false} disableTransitionOnChange>
          <TooltipProvider>
            {children}
            <Toaster position="top-right" richColors />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
