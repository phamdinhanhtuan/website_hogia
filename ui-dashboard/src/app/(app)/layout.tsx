import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { SiteHeader } from "@/components/layout/site-header";
import { LockProvider } from "@/components/layout/lock-screen";

// Nguồn: next-shadcn-admin-dashboard (MIT) — src/app/(main)/dashboard/layout.tsx
// Giữ: sidebar kiểu "inset" (khung nội dung bo góc nổi trên nền sidebar), header 56px có viền dưới.
// Bỏ: bộ chọn bố cục/theme preset, menu GitHub, đổi tài khoản (màu là nghiệp vụ, không cho đổi).
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <LockProvider>
      <SidebarProvider style={{ "--sidebar-width": "calc(var(--spacing) * 68)" } as React.CSSProperties}>
        <AppSidebar />
        <SidebarInset className="min-w-0 overflow-x-clip md:peer-data-[variant=inset]:border">
          <header className="sticky top-0 z-40 flex h-[var(--topbar-h)] shrink-0 items-center border-b bg-card px-4 md:rounded-t-xl lg:px-6">
            <SiteHeader />
          </header>
          {/* SidebarInset đã là <main>; tránh lồng 2 thẻ main */}
          <div className="min-w-0 flex-1">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </LockProvider>
  );
}
