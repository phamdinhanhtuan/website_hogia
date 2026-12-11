'use client';

import { useOverrideToasts } from '@/features/approval/use-override-toasts';
import { Breadcrumb } from '@/components/layout/breadcrumb';
import { ResetDemoButton } from '@/features/demo/reset-demo-button';
import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  ChevronDown,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Pill,
  Tablet,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import { DataModeBadge } from '@/components/shared/demo-badge';
import { useSession } from '@/features/auth/use-session';
import { useLogout } from '@/features/auth/use-logout';
import { PC_HOME, PC_SCREENS, screensFor } from '@/features/navigation/screens';
import { cn } from '@/lib/cn';
import { formatDateTime } from '@/lib/format';
import { roleLabel } from '@/lib/roles';
import { notificationsFor } from '@/features/navigation/derive-tasks';
import { useDemoDb } from '@/mocks/demo-db';
import { Role } from '@/types/auth';
import { useDismissable } from './use-dismiss';

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  code?: string;
}

const ADMIN_SLUGS = new Set(['nguoi-dung', 'phien-lam-viec', 'api-key', 'audit-log']);

function NavLink({ item, collapsed, active }: { item: NavItem; collapsed: boolean; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? 'page' : undefined}
      title={item.code ? `${item.label} (${item.code})` : item.label}
      className={cn(
        'flex h-10 items-center gap-3 rounded-md px-3 text-text-inverse/85 hover:bg-primary-700 hover:text-text-inverse',
        active && 'bg-primary-600 font-semibold text-text-inverse',
        collapsed ? 'justify-center px-0' : 'max-tablet:justify-center max-tablet:px-0',
      )}
    >
      <Icon aria-hidden className="size-5 shrink-0" />
      {!collapsed && <span className="min-w-0 flex-1 truncate max-tablet:sr-only">{item.label}</span>}
    </Link>
  );
}

/** Tiêu đề nhóm menu; khi menu chỉ còn icon (thu gọn hoặc màn < 768px, breakpoint `tablet`) thay bằng đường kẻ. */
function NavSection({ label, collapsed }: { label: string; collapsed: boolean }) {
  if (collapsed) return <hr className="my-3 border-text-inverse/15" />;
  return (
    <>
      <p className="px-3 pt-5 pb-1 text-caption font-semibold uppercase tracking-wide text-text-inverse/60 max-tablet:hidden">{label}</p>
      <hr className="my-3 border-text-inverse/15 tablet:hidden" />
    </>
  );
}

function NotificationBell({ roles }: { roles: Role[] }) {
  const { open, setOpen, ref, triggerProps, panelId } = useDismissable<HTMLDivElement>();
  const { mode } = useSession();
  const db = useDemoDb();
  const items = mode === 'mock' ? notificationsFor(db, roles) : [];
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        {...triggerProps}
        onClick={() => setOpen(!open)}
        aria-label={items.length > 0 ? `${items.length} thông báo mới` : 'Thông báo'}
        className="relative inline-flex size-9 items-center justify-center rounded-md hover:bg-surface-muted"
      >
        <Bell aria-hidden className="size-5" />
        {items.length > 0 && (
          <span className="absolute -top-0.5 -right-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[11px] font-bold text-text-inverse">
            {items.length}
          </span>
        )}
      </button>
      {open && (
        <section id={panelId} aria-labelledby={`${panelId}-title`} className="absolute right-0 z-40 mt-2 w-[min(24rem,calc(100vw-2rem))] rounded-lg border border-border bg-surface shadow-dialog">
          <p id={`${panelId}-title`} className="border-b border-border px-4 py-3 font-semibold">
            Thông báo
          </p>
          {items.length === 0 ? (
            <p className="px-4 py-6 text-center text-text-muted">
              {mode === 'mock' ? 'Không có thông báo mới.' : 'Backend chưa có kênh thông báo realtime (GĐ4).'}
            </p>
          ) : (
            <ul className="max-h-96 overflow-y-auto">
              {items.map((n) => (
                <li
                  key={n.id}
                  className={cn(
                    'border-b border-border border-l-4 px-4 py-3 last:border-b-0',
                    n.tone === 'danger' ? 'border-l-alert-red' : 'border-l-alert-orange',
                  )}
                >
                  <p className="font-semibold">{n.title}</p>
                  <p className="text-text-muted">{n.detail}</p>
                  <p className="mt-1 text-caption text-text-muted">{formatDateTime(n.at)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}

function UserMenu() {
  const { user, mode } = useSession();
  const { logout, pending } = useLogout();
  const { open, setOpen, ref, triggerProps, panelId } = useDismissable<HTMLDivElement>();
  if (!user) return null;
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        {...triggerProps}
        onClick={() => setOpen(!open)}
        className="inline-flex h-9 items-center gap-2 rounded-md px-2 hover:bg-surface-muted"
      >
        <span className="inline-flex size-7 items-center justify-center rounded-full bg-primary-100 text-primary-700">
          <UserRound aria-hidden className="size-4" />
        </span>
        <span className="text-left leading-tight max-tablet:sr-only">
          <span className="block font-semibold">{user.fullName}</span>
          <span className="block text-caption text-text-muted">{roleLabel(user.roles)}</span>
        </span>
        <ChevronDown aria-hidden className="size-4 text-text-muted max-tablet:hidden" />
      </button>
      {open && (
        <div id={panelId} className="absolute right-0 z-40 mt-2 w-64 rounded-lg border border-border bg-surface py-2 shadow-dialog">
          <p className="px-4 pb-2 text-caption text-text-muted">Đăng nhập với tên {user.username}</p>
          <button
            type="button"
            onClick={logout}
            disabled={pending}
            className="flex h-9 w-full items-center gap-2 px-4 text-left hover:bg-surface-muted"
          >
            <LogOut aria-hidden className="size-4" />
            Đăng xuất
          </button>
          {mode === 'mock' && <ResetDemoButton className="h-9 w-full px-4 text-left hover:bg-surface-muted" onDone={() => setOpen(false)} />}
        </div>
      )}
    </div>
  );
}

/**
 * Khung PC (06-screens-pc): Sidebar 240px (thu gọn 72px) nền primary-900, menu theo vai trò
 * (mục không có quyền bị ẨN); Header: breadcrumb trái — thông báo + người dùng phải.
 */
export function PcShell({ children }: { children: ReactNode }) {
  const { user, mode } = useSession();
  useOverrideToasts();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const roles = user?.roles ?? [];

  const business: NavItem[] = [
    { href: '/pc', label: PC_HOME.title, icon: PC_HOME.icon },
    ...screensFor('pc', roles)
      .filter((s) => !ADMIN_SLUGS.has(s.slug))
      .map((s) => ({ href: `/pc/${s.slug}`, label: s.title, icon: s.icon, code: s.code })),
  ];
  const admin: NavItem[] = screensFor('pc', roles)
    .filter((s) => ADMIN_SLUGS.has(s.slug))
    .map((s) => ({ href: `/pc/${s.slug}`, label: s.title, icon: s.icon, code: s.code }));
  const tabletScreens = screensFor('tablet', roles);

  const current = PC_SCREENS.find((s) => pathname === `/pc/${s.slug}`);

  return (
    <div
      className={cn(
        'grid min-h-dvh bg-bg transition-[grid-template-columns] duration-200',
        collapsed ? 'grid-cols-[72px_1fr]' : 'grid-cols-[72px_1fr] tablet:grid-cols-[240px_1fr]',
      )}
    >
      <aside className="sticky top-0 flex h-dvh flex-col bg-primary-900 text-text-inverse">
        <div className={cn('flex h-topbar items-center gap-3 border-b border-text-inverse/15 px-4', collapsed ? 'justify-center px-0' : 'max-tablet:justify-center max-tablet:px-0')}>
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-primary-600">
            <Pill aria-hidden className="size-5" />
          </span>
          {!collapsed && (
            <span className="leading-tight max-tablet:hidden">
              <span className="block font-bold">HOGIA WMS</span>
              <span className="block text-caption text-text-inverse/70">Kho NL & Sản xuất Dược</span>
            </span>
          )}
        </div>
        <nav aria-label="Menu chính" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {business.map((item) => (
            <NavLink key={item.href} item={item} collapsed={collapsed} active={pathname === item.href} />
          ))}
          {admin.length > 0 && (
            <>
              <NavSection label="Quản trị" collapsed={collapsed} />
              {admin.map((item) => (
                <NavLink key={item.href} item={item} collapsed={collapsed} active={pathname === item.href} />
              ))}
            </>
          )}
          {tabletScreens.length > 0 && (
            <>
              <NavSection label="Thao tác tại kho" collapsed={collapsed} />
              <NavLink item={{ href: '/tablet', label: 'Mở giao diện Tablet', icon: Tablet }} collapsed={collapsed} active={false} />
            </>
          )}
        </nav>
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
          className={cn('flex h-12 items-center gap-3 border-t border-text-inverse/15 px-6 text-text-inverse/85 hover:bg-primary-700 max-tablet:hidden', collapsed && 'justify-center px-0')}
        >
          {collapsed ? <PanelLeftOpen aria-hidden className="size-5" /> : <PanelLeftClose aria-hidden className="size-5" />}
          {!collapsed && 'Thu gọn'}
        </button>
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-topbar items-center gap-2 border-b border-border bg-surface px-3 tablet:gap-4 tablet:px-6">
          <span aria-hidden className="flex-1 tablet:hidden" />
          <Breadcrumb className="flex-1 max-tablet:hidden" items={[{ label: 'HOGIA WMS', href: '/pc' }, ...(current ? [{ label: current.title }] : [{ label: PC_HOME.title }])]} />
          <DataModeBadge mode={mode} />
          <NotificationBell roles={roles} />
          <UserMenu />
        </header>
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 tablet:p-6">{children}</main>
      </div>
    </div>
  );
}

