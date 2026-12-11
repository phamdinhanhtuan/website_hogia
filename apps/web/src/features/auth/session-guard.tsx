'use client';

import { useEffect, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LoaderCircle, MonitorSmartphone, ShieldX } from 'lucide-react';
import { toast } from 'sonner';
import { HEARTBEAT_INTERVAL_MS } from '@/lib/config';
import { hasAnyRole, homeOf, roleLabel } from '@/lib/roles';
import type { Role } from '@/types/auth';
import { authService } from '@/services/auth.service';
import { onSessionError } from '@/services/api-client';
import { LockScreen } from './lock-screen';
import { closedByAdmin, sessionStore } from './session-store';
import { useSession } from './use-session';
import { goToLoginHard, useLogout } from './use-logout';
import { Button } from '@/components/shared/button';

const ACTIVITY_EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;

export function FullPageLoading({ label }: { label: string }) {
  return (
    <div role="status" className="flex min-h-dvh items-center justify-center gap-3 bg-bg text-text-muted">
      <LoaderCircle aria-hidden className="size-6 animate-spin" />
      {label}
    </div>
  );
}

/** BR-AUTH-02: tài khoản vừa đăng nhập ở tab/thiết bị khác — hoặc Admin đóng phiên (P5) → phiên này bị đóng. */
function ReplacedScreen({ username }: { username: string }) {
  const admin = closedByAdmin(username);
  return (
    <div data-density="touch" className="flex min-h-dvh items-center justify-center bg-bg p-6">
      <div role="alert" className="w-full max-w-[560px] rounded-lg border border-border bg-surface p-8 shadow-dialog">
        <MonitorSmartphone aria-hidden className="size-12 text-warning" />
        <h1 className="mt-4 text-h1">{admin ? 'Phiên làm việc đã bị Quản trị viên đóng' : 'Tài khoản đã đăng nhập ở nơi khác'}</h1>
        <p className="mt-2 text-text-muted">
          {admin
            ? `Tài khoản quản trị "${admin}" đã đóng phiên của bạn. Dữ liệu chưa lưu trên màn hình này không được ghi nhận.`
            : 'Mỗi tài khoản chỉ có 1 phiên hoạt động (BR-AUTH-02). Phiên trên thiết bị này đã bị đóng.'}
        </p>
        <div className="mt-8 flex justify-end">
          <Button
            size="lg"
            onClick={() => {
              sessionStore.clear();
              goToLoginHard();
            }}
          >
            Đăng nhập lại
          </Button>
        </div>
      </div>
    </div>
  );
}

function ForbiddenScreen({ roles }: { roles: Role[] }) {
  const { logout } = useLogout();
  return (
    <div data-density="touch" className="flex min-h-dvh items-center justify-center bg-bg p-6">
      <div role="alert" className="w-full max-w-[560px] rounded-lg border border-border bg-surface p-8 shadow-dialog">
        <ShieldX aria-hidden className="size-12 text-danger" />
        <h1 className="mt-4 text-h1">Không có quyền truy cập</h1>
        <p className="mt-2 text-text-muted">Vai trò {roleLabel(roles)} không dùng khu vực này.</p>
        <div className="mt-8 flex items-center gap-4">
          <Button variant="ghost" onClick={logout}>
            Đăng xuất
          </Button>
          <div className="flex-1" />
          <Link
            href={homeOf(roles)}
            className="inline-flex h-btn-lg min-w-[160px] items-center justify-center rounded-md bg-primary-600 px-7 text-[20px] font-semibold text-text-inverse hover:bg-primary-700"
          >
            Về trang của tôi
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * Bảo vệ khu vực cần đăng nhập + theo dõi thao tác để khóa phiên sau 15 phút (BR-AUTH-03).
 * Khi khóa: nội dung giữ nguyên (inert), màn khóa phủ lên trên.
 */
export function SessionGuard({ allowedRoles, children }: { allowedRoles: Role[]; children: ReactNode }) {
  const session = useSession();
  const router = useRouter();
  const { status, mode } = session;

  useEffect(() => {
    if (status === 'anonymous') router.replace('/login');
  }, [status, router]);

  // Phiên không còn hoạt động (khóa / bị thay / đăng xuất) → gỡ mọi toast: toast cảnh báo không tự tắt và có nút
  // hành động, không được hiện trên màn khóa hay lộ dữ liệu sang người dùng sau.
  useEffect(() => {
    if (status === 'locked' || status === 'replaced' || status === 'anonymous') toast.dismiss();
  }, [status]);

  // Theo dõi thao tác + kiểm tra hết hạn định kỳ; chế độ API gửi heartbeat khi người dùng còn thao tác.
  useEffect(() => {
    if (status !== 'active') return;
    let lastBeat = Date.now();
    const onActivity = () => sessionStore.touch();
    const onWake = () => sessionStore.checkIdle();
    ACTIVITY_EVENTS.forEach((ev) => window.addEventListener(ev, onActivity, { passive: true }));
    document.addEventListener('visibilitychange', onWake);
    window.addEventListener('focus', onWake);
    const timer = window.setInterval(() => {
      sessionStore.checkIdle();
      const now = Date.now();
      if (mode === 'api' && now - lastBeat >= HEARTBEAT_INTERVAL_MS && sessionStore.lastActivity() > lastBeat) {
        lastBeat = now;
        authService('api').heartbeat(sessionStore.getToken()).catch(() => undefined);
      }
    }, 5_000);
    return () => {
      ACTIVITY_EVENTS.forEach((ev) => window.removeEventListener(ev, onActivity));
      document.removeEventListener('visibilitychange', onWake);
      window.removeEventListener('focus', onWake);
      window.clearInterval(timer);
    };
  }, [status, mode]);

  // Lỗi 401 từ Backend: thay phiên → màn "đăng nhập nơi khác"; hết hạn → KHÓA (không đá ra đăng nhập).
  useEffect(() => {
    onSessionError((err) => {
      if (err.code === 'SESSION_REPLACED') sessionStore.markReplaced();
      else sessionStore.lock('server-expired');
    });
    return () => onSessionError(null);
  }, []);

  // Luôn render {children} (Next 16 cần đủ cây segment để kiểm tra instant navigation);
  // khi chưa có phiên hợp lệ thì ẩn + inert và hiển thị màn tương ứng phủ lên.
  let overlay: ReactNode = null;
  if (status === 'unknown' || status === 'anonymous' || !session.user) {
    overlay = <FullPageLoading label="Đang kiểm tra phiên đăng nhập…" />;
  } else if (status === 'replaced') {
    overlay = <ReplacedScreen username={session.user.username} />;
  } else if (!hasAnyRole(session.user.roles, allowedRoles)) {
    overlay = <ForbiddenScreen roles={session.user.roles} />;
  } else if (status === 'locked') {
    overlay = <LockScreen session={session} />;
  }
  const showContent = overlay === null || status === 'locked';
  const interactive = overlay === null;

  return (
    <>
      <div hidden={!showContent} inert={!interactive} aria-hidden={!interactive || undefined}>
        {children}
      </div>
      {overlay}
    </>
  );
}
