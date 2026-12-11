"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { BellRing, Lock, LogOut, Moon, SearchIcon, Sun, UserRound } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { ALL_LEAVES, isActive, sectionOf } from "@/lib/nav";
import { CURRENT_USER, NOTIFICATIONS, ROLES } from "@/lib/mock-data";
import { initials } from "@/lib/utils";
import { useLock } from "@/components/layout/lock-screen";
import { AlertDot } from "@/components/common/status";

/** Header chuyển thể từ `site-header` của dashboard-shell-01: thêm tiêu đề trang, tìm màn hình, đổi giao diện sáng/tối. */
export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const { lock } = useLock();
  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(false);

  const current = ALL_LEAVES.find((l) => isActive(pathname, l.href));
  const section = sectionOf(pathname);
  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    return ALL_LEAVES.filter((l) => l.title.toLowerCase().includes(term)).slice(0, 6);
  }, [q]);

  const go = (href: string) => {
    setQ("");
    setFocused(false);
    router.push(href);
  };

  return (
    <div className="flex w-full items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mx-1 h-5" />
        <nav aria-label="Vị trí" className="hidden min-w-0 md:block">
          <ol className="flex items-center gap-1.5 text-sm">
            {section && (
              <>
                <li className="text-muted-foreground">{section.label}</li>
                <li aria-hidden className="text-muted-foreground/60">/</li>
              </>
            )}
            <li className="truncate font-medium" aria-current="page">{current?.title ?? "HOGIA WMS"}</li>
          </ol>
        </nav>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <div className="relative hidden sm:block">
          <InputGroup className="w-56 rounded-xl lg:w-72">
            <InputGroupInput
              placeholder="Tìm màn hình…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 150)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && results[0]) go(results[0].href);
              }}
              aria-label="Tìm màn hình"
            />
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
          </InputGroup>
          {focused && results.length > 0 && (
            <ul className="absolute top-full right-0 left-0 z-50 mt-1 overflow-hidden rounded-xl border bg-popover p-1 shadow-lg">
              {results.map((r) => (
                <li key={r.href}>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => go(r.href)}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-muted"
                  >
                    <r.icon className="size-4 text-muted-foreground" />
                    {r.title}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="rounded-full"
          aria-label="Đổi giao diện sáng/tối"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          <Sun className="hidden dark:block" />
          <Moon className="dark:hidden" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="icon" className="relative rounded-full" aria-label="Thông báo">
                <BellRing />
                <span className="absolute top-1 right-1 size-2 rounded-full bg-danger" />
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Thông báo</DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            {NOTIFICATIONS.map((n) => (
              <DropdownMenuItem key={n.title} className="items-start gap-3 py-2" render={<Link href={n.href} />}>
                <AlertDot level={n.level} className="mt-1.5" />
                <span className="grid flex-1 gap-0.5">
                  <span className="text-sm font-medium">{n.title}</span>
                  <span className="text-xs text-muted-foreground">{n.body}</span>
                </span>
                <span className="text-xs text-muted-foreground tabular-nums">{n.at}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button type="button" className="flex items-center gap-2 rounded-full p-0.5 pr-0.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 md:pr-3 md:hover:bg-muted" aria-label="Tài khoản">
                <Avatar className="size-8">
                  <AvatarFallback className="bg-brand text-xs font-semibold text-brand-foreground">{initials(CURRENT_USER.name)}</AvatarFallback>
                </Avatar>
                <span className="hidden text-left leading-tight md:block">
                  <span className="block text-sm font-medium">{CURRENT_USER.name}</span>
                  <span className="block text-xs text-muted-foreground">{ROLES[CURRENT_USER.role].label}</span>
                </span>
              </button>
            }
          />
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="font-normal">
                <p className="font-medium text-foreground">{CURRENT_USER.name}</p>
                <p className="text-xs">@{CURRENT_USER.username} · {CURRENT_USER.device}</p>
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
      </div>
    </div>
  );
}
