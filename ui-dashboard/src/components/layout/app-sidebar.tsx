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
import { NavUser } from "@/components/layout/nav-user";
import { NAV, isActive } from "@/lib/nav";

// Nguồn: next-shadcn-admin-dashboard (MIT) — src/app/(main)/dashboard/_components/sidebar/app-sidebar.tsx, nav-main.tsx
// Đổi: menu theo 6 nhóm nghiệp vụ (lib/nav.ts), link bằng next/link; bỏ nút "Quick Create", thẻ quảng cáo;
// Sidebar nền primary-900, mục đang mở nền primary-600 (docs/design-system/06-screens-pc.md).
export function AppSidebar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/" aria-label="Về Dashboard" />}>
              <Logo inverted />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <nav aria-label="Menu chính">
          {NAV.map((section) => (
            <SidebarGroup key={section.label}>
              <SidebarGroupLabel>{section.label}</SidebarGroupLabel>
              <SidebarMenu>
                {section.items.map((item) => {
                  const active = isActive(pathname, item.href);
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        isActive={active}
                        tooltip={item.title}
                        onClick={() => setOpenMobile(false)}
                        className="text-sidebar-foreground/85 data-active:bg-sidebar-primary data-active:font-medium data-active:text-sidebar-primary-foreground data-active:hover:bg-sidebar-primary data-active:hover:text-sidebar-primary-foreground"
                        render={<Link href={item.href} />}
                      >
                        <item.icon />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                      {item.badge && (
                        <SidebarMenuBadge className="rounded-full bg-danger text-primary-foreground">{item.badge}</SidebarMenuBadge>
                      )}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </nav>
      </SidebarContent>

      <SidebarFooter>
        <p className="flex items-center gap-2 px-2 text-xs text-sidebar-foreground/70 group-data-[collapsible=icon]:hidden">
          <ShieldCheck className="size-3.5 shrink-0" />
          Bản demo, dữ liệu mẫu
        </p>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}
