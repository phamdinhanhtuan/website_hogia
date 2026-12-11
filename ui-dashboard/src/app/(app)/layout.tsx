import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { SiteHeader } from "@/components/layout/site-header";
import { LockProvider } from "@/components/layout/lock-screen";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <LockProvider>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="min-w-0 bg-muted/30">
          <header className="sticky top-0 z-40 flex h-16 items-center border-b bg-background/95 px-4 backdrop-blur sm:px-6">
            <SiteHeader />
          </header>
          {/* SidebarInset đã là <main>; tránh lồng 2 thẻ main */}
          <div className="flex-1">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </LockProvider>
  );
}
