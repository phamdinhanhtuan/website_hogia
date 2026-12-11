"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Logo } from "@/components/layout/logo";
import { NAV, isActive } from "@/lib/nav";

/**
 * Chuyển thể từ block `dashboard-shell-01` (shadcnspace, MIT). Thay đổi so với bản gốc:
 * - Link bằng next/link + `render` của SidebarMenuButton (bản gốc lồng <a> trong <button>, chỉ chữ bấm được, tải lại trang).
 * - Bỏ simplebar-react + chiều cao "magic number" → dùng cuộn sẵn của SidebarContent.
 * - Bỏ thẻ quảng cáo "Grab Pro" và ảnh tải từ CDN bên ngoài.
 * - Active theo tiền tố đường dẫn, màu lấy từ token (không hard-code text-white / blue-500).
 * - Phong cách Muro: mục đang mở là viên tối, icon vàng thương hiệu.
 */
export function AppSidebar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar collapsible="icon" className="border-r bg-background">
      <SidebarHeader className="px-4 pt-5 pb-3 group-data-[collapsible=icon]:px-2">
        <Link href="/" aria-label="Về Dashboard">
          <Logo />
        </Link>
      </SidebarHeader>

      <SidebarContent className="gap-0 px-2 pb-4">
        <nav aria-label="Menu chính">
        {NAV.map((section) => (
          <SidebarGroup key={section.label} className="py-1.5">
            <SidebarGroupLabel className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {section.label}
            </SidebarGroupLabel>
            <SidebarMenu className="gap-0.5">
              {section.items.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={active}
                      tooltip={item.title}
                      onClick={() => setOpenMobile(false)}
                      className="h-9 rounded-lg px-3 data-active:bg-primary data-active:font-medium data-active:text-primary-foreground data-active:hover:bg-primary data-active:hover:text-primary-foreground data-active:[&>svg]:text-brand"
                      render={<Link href={item.href} />}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                    {item.badge && (
                      <SidebarMenuBadge className="rounded-full bg-danger/10 text-danger-ink peer-data-active/menu-button:bg-primary-foreground/20 peer-data-active/menu-button:text-primary-foreground">
                        {item.badge}
                      </SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
        </nav>
      </SidebarContent>

      <SidebarFooter className="border-t p-4 group-data-[collapsible=icon]:hidden">
        <div className="flex items-start gap-3 rounded-xl bg-muted/60 p-3">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success-ink" />
          <div className="text-xs leading-relaxed text-muted-foreground">
            <p className="font-medium text-foreground">Môi trường DEMO</p>
            Dữ liệu mẫu, chưa kết nối hệ thống thật
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
