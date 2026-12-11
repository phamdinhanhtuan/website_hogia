'use client';

import { useEffect, useRef, useState, type FormEvent, type RefObject } from 'react';
import { Lock, LockOpen, LogOut } from 'lucide-react';
import { Button } from '@/components/shared/button';
import { PasswordField, TextField } from '@/components/forms/text-field';
import { Alert } from '@/components/feedback/alert';
import { DataModeBadge } from '@/components/shared/demo-badge';
import { roleLabel } from '@/lib/roles';
import { DEMO_PASSWORD } from '@/mocks/demo-accounts';
import { authService } from '@/services/auth.service';
import { ApiError } from '@/services/api-client';
import type { SessionSnapshot } from './session-store';
import { sessionStore } from './session-store';
import { useLogout } from './use-logout';

/**
 * Giữ màn khóa là modal TRÊN CÙNG của top layer: mở bằng showModal(), mở lại nếu bị đóng (Esc lần 2 — CloseWatcher),
 * và nâng lên lại khi có dialog khác mở sau nó. Mọi thứ bên dưới (dialog xác nhận, Sheet/ScanSheet, toast) trở nên inert.
 */
function useTopmostModal(ref: RefObject<HTMLDialogElement | null>) {
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    let active = true;
    const raise = () => {
      if (!active || !dialog.isConnected) return;
      if (dialog.open) dialog.close();
      dialog.showModal();
      dialog.querySelector<HTMLInputElement>('input[type="password"]')?.focus();
    };
    const onCancel = (e: Event) => e.preventDefault();
    const onClose = () => {
      if (active && !dialog.open) raise();
    };
    dialog.addEventListener('cancel', onCancel);
    dialog.addEventListener('close', onClose);
    raise();
    const observer = new MutationObserver((records) => {
      if (
        records.some(
          (r) => r.target !== dialog && r.target instanceof HTMLDialogElement && r.target.open,
        )
      )
        raise();
    });
    observer.observe(document.body, { subtree: true, attributeFilter: ['open'] });
    return () => {
      active = false;
      observer.disconnect();
      dialog.removeEventListener('cancel', onCancel);
      dialog.removeEventListener('close', onClose);
      if (dialog.open) dialog.close();
    };
  }, [ref]);
}

/**
 * T0 — Màn khóa phiên (BR-AUTH-03): phủ toàn màn hình, nhập lại mật khẩu → [Mở khóa (P)].
 * Nội dung bên dưới KHÔNG bị gỡ → dữ liệu đang nhập dở được giữ nguyên, nhưng không thao tác được.
 */
export function LockScreen({ session }: { session: SessionSnapshot }) {
  const user = session.user!;
  const ref = useRef<HTMLDialogElement>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const { logout, pending: loggingOut } = useLogout();
  const minutes = Math.round(session.idleTimeoutMs / 60_000);
  useTopmostModal(ref);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!password) {
      setError('Nhập mật khẩu để mở khóa');
      return;
    }
    setPending(true);
    setError(null);
    try {
      if (session.mode === 'mock') {
        await new Promise((r) => setTimeout(r, 300));
        if (password !== DEMO_PASSWORD)
          throw new ApiError('UNAUTHORIZED', 'Mật khẩu không đúng', 401);
        sessionStore.unlock(null);
      } else {
        // Backend chưa có /auth/refresh → đăng nhập lại để lấy token mới (phiên cũ của chính user bị thay).
        const result = await authService('api').login(user.username, password);
        sessionStore.unlock(result.accessToken);
      }
    } catch (err) {
      setError(
        err instanceof ApiError && err.code === 'UNAUTHORIZED'
          ? 'Mật khẩu không đúng'
          : err instanceof Error
            ? err.message
            : 'Không mở khóa được',
      );
      setPassword('');
    } finally {
      setPending(false);
    }
  }

  return (
    // pointer-events-auto: Radix (Sheet đang mở) đặt body{pointer-events:none}; màn khóa vẫn phải bấm được.
    <dialog
      ref={ref}
      aria-labelledby="lock-title"
      data-density="touch"
      className="pointer-events-auto m-0 size-full max-h-none max-w-none overflow-y-auto border-0 bg-bg p-0 text-text backdrop:bg-bg"
    >
      <div className="flex min-h-full items-center justify-center p-6">
        <form
          onSubmit={onSubmit}
          className="w-full max-w-[560px] rounded-lg border border-border bg-surface shadow-dialog"
        >
          <div className="flex flex-col gap-5 p-8">
            <div className="flex items-start justify-between gap-4">
              <span className="inline-flex size-14 items-center justify-center rounded-full bg-primary-100 text-primary-700">
                <Lock aria-hidden className="size-7" />
              </span>
              <DataModeBadge mode={session.mode} />
            </div>
            <div>
              <h1 id="lock-title" className="text-h1">
                Phiên làm việc đã khóa
              </h1>
              <p className="mt-2 text-text-muted">
                {session.lockReason === 'server-expired'
                  ? 'Máy chủ báo phiên đăng nhập đã hết hạn. Nhập lại mật khẩu để tiếp tục.'
                  : `Không có thao tác trong ${minutes} phút (BR-AUTH-03).`}{' '}
                Dữ liệu đang nhập dở vẫn được giữ nguyên.
              </p>
            </div>
            <TextField
              label="Người dùng"
              value={`${user.fullName} · ${roleLabel(user.roles)}`}
              locked
              readOnly
            />
            <PasswordField
              label="Mật khẩu"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={error ?? undefined}
            />
            {session.mode === 'mock' && (
              <Alert tone="info" title="Chế độ demo">
                Mật khẩu là mật khẩu demo hiển thị ở màn đăng nhập.
              </Alert>
            )}
          </div>
          <div className="flex items-center gap-[var(--gap-buttons)] border-t border-border px-8 py-4">
            {/* Không khóa nút này khi đang mở khóa: mạng treo thì người dùng vẫn thoát được (yêu cầu có hạn chờ 15 giây). */}
            <Button variant="ghost" icon={LogOut} onClick={logout} loading={loggingOut}>
              Đăng xuất
            </Button>
            <div className="flex-1" />
            <Button type="submit" variant="primary" size="lg" icon={LockOpen} loading={pending}>
              Mở khóa
            </Button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
