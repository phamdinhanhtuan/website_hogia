"use client";

import Link from "next/link";
import { EllipsisVertical, Lock, LogOut, UserRound } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";
import { useLock } from "@/components/layout/lock-screen";
import { CURRENT_USER, ROLES } from "@/lib/mock-data";
import { initials } from "@/lib/utils";

// Nguồn: next-shadcn-admin-dashboard (MIT) — src/app/(main)/dashboard/_components/sidebar/nav-user.tsx
// Đổi: hiện vai trò thay email; menu chỉ còn Hồ sơ, Khóa màn hình (BR-AUTH-03), Đăng xuất.
export function NavUser() {
  const { isMobile } = useSidebar();
  const { lock } = useLock();
  const role = ROLES[CURRENT_USER.role].label;

  const who = (
    <>
      <Avatar className="size-8 rounded-lg">
        <AvatarFallback className="rounded-lg bg-primary text-xs font-semibold text-primary-foreground">
          {initials(CURRENT_USER.name)}
        </AvatarFallback>
      </Avatar>
      <span className="grid flex-1 text-left text-sm leading-tight">
        <span className="truncate font-medium">{CURRENT_USER.name}</span>
        <span className="truncate text-xs opacity-70">{role}</span>
      </span>
    </>
  );

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton size="lg" aria-label="Tài khoản" className="data-popup-open:bg-sidebar-accent">
                {who}
                <EllipsisVertical className="ml-auto size-4" />
              </SidebarMenuButton>
            }
          />
          <DropdownMenuContent side={isMobile ? "bottom" : "right"} align="end" sideOffset={4} className="min-w-60 rounded-lg">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="p-0 font-normal">
                <span className="flex items-center gap-2 px-1 py-1.5 text-foreground">{who}</span>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link href="/quan-tri/nguoi-dung" />}>
              <UserRound /> Hồ sơ & phiên làm việc
            </DropdownMenuItem>
            <DropdownMenuItem onClick={lock}>
              <Lock /> Khóa màn hình
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" render={<Link href="/dang-nhap" />}>
              <LogOut /> Đăng xuất
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
