'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CircleCheck,
  DatabaseZap,
  LayoutGrid,
  LoaderCircle,
  LogIn,
  Monitor,
  OctagonAlert,
  Pill,
  RefreshCw,
  Server,
  Tablet,
} from 'lucide-react';
import { Alert } from '@/components/feedback/alert';
import { ConfirmDialog } from '@/components/feedback/dialog';
import { PasswordField, TextField } from '@/components/forms/text-field';
import { Button } from '@/components/shared/button';
import { DataModeBadge } from '@/components/shared/demo-badge';
import { dataModeStore } from '@/features/auth/data-mode-store';
import { ResetDemoButton } from '@/features/demo/reset-demo-button';
import { sessionStore } from '@/features/auth/session-store';
import { goToLoginHard } from '@/features/auth/use-logout';
import { useDataMode, useSession } from '@/features/auth/use-session';
import { API_ALLOWED, API_BASE_URL, DEMO_ALLOWED, type DataMode } from '@/lib/config';
import { cn } from '@/lib/cn';
import { homeOf, ROLE_INFO } from '@/lib/roles';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '@/mocks/demo-accounts';
import { ApiError } from '@/services/api-client';
import { authService, checkApiHealth, type ApiHealth } from '@/services/auth.service';

/**
 * Công tắc nguồn dữ liệu (chỉ có ở bản dựng cho phép demo): 2 nút bật/tắt `aria-pressed` trong nhóm có tên
 * (fieldset/legend) — mỗi nút tự nhận Tab/Enter/Space, không cần xử lý phím mũi tên như radiogroup tự viết.
 */
function ModeSwitch({ mode }: { mode: DataMode }) {
  const options: { value: DataMode; label: string; icon: typeof Server }[] = [
    { value: 'mock', label: 'Dữ liệu demo', icon: DatabaseZap },
    { value: 'api', label: 'API thật', icon: Server },
  ];
  return (
    <fieldset>
      <legend className="mb-1.5 text-label">Nguồn dữ liệu</legend>
      <div className="grid grid-cols-2 gap-2 rounded-md border border-border-strong bg-surface-muted p-1">
        {options.map((o) => {
          const Icon = o.icon;
          const selected = mode === o.value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={selected}
              onClick={() => dataModeStore.set(o.value)}
              className={cn(
                'inline-flex min-h-touch items-center justify-center gap-2 rounded-sm px-3 font-semibold',
                selected ? 'bg-surface text-primary-700 shadow-card' : 'text-text hover:bg-surface',
              )}
            >
              <Icon aria-hidden className="size-5" />
              {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Trạng thái Backend (chế độ API). Remount bằng `key` để kiểm tra lại. */
function ApiStatus({ onRetry }: { onRetry: () => void }) {
  const [health, setHealth] = useState<ApiHealth | null>(null);
  useEffect(() => {
    const ctrl = new AbortController();
    checkApiHealth(ctrl.signal)
      .then(setHealth)
      .catch(() => undefined);
    return () => ctrl.abort();
  }, []);

  if (!health) {
    return (
      <p role="status" className="flex items-center gap-2 text-text-muted">
        <LoaderCircle aria-hidden className="size-5 animate-spin" />
        Đang kiểm tra Backend tại {API_BASE_URL}…
      </p>
    );
  }
  if (health.status === 'ok') {
    return (
      <Alert tone="success" title="Backend đang chạy">
        Đăng nhập sẽ gọi <code className="font-mono">POST /auth/login</code> thật. Tài khoản phải có trong database Backend.
      </Alert>
    );
  }
  return (
    <Alert
      tone="danger"
      title="Không kết nối được Backend"
      action={
        <Button variant="secondary" size="sm" icon={RefreshCw} onClick={onRetry}>
          Kiểm tra lại
        </Button>
      }
    >
      {health.message}{' '}
      {DEMO_ALLOWED ? (
        <>
          Hãy chạy API (<code className="font-mono">npm run dev:api</code>) hoặc chuyển về Dữ liệu demo.
        </>
      ) : (
        'Liên hệ quản trị hệ thống.'
      )}
    </Alert>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const session = useSession();
  const mode = useDataMode();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ username?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [healthKey, setHealthKey] = useState(0);

  // Đã có phiên → về trang của vai trò. Phiên bị thay thế → dọn rồi TẢI LẠI trang đăng nhập: các màn của người
  // dùng trước (Next giữ ẩn kèm state) không được sống sót sang phiên của người đăng nhập sau.
  useEffect(() => {
    if ((session.status === 'active' || session.status === 'locked') && session.user) {
      router.replace(homeOf(session.user.roles));
    } else if (session.status === 'replaced') {
      sessionStore.clear();
      goToLoginHard();
    }
  }, [session.status, session.user, router]);

  // Next 16 (cacheComponents) giữ trang đã rời ở dạng ẩn kèm state. Rời màn đăng nhập → xóa mật khẩu và
  // trạng thái "đang gửi", để lần quay lại (đăng xuất, bị đóng phiên) có form sạch, nút không kẹt "đang đăng nhập".
  useEffect(
    () => () => {
      setPassword('');
      setPending(false);
      setConfirmReplace(false);
      setFormError(null);
    },
    [],
  );

  async function doLogin() {
    setConfirmReplace(false);
    setPending(true);
    setFormError(null);
    try {
      const result = await authService(mode).login(username.trim(), password);
      sessionStore.start({ user: result.user, mode, token: result.accessToken, idleTimeoutMs: result.idleTimeoutSeconds * 1000 });
      router.replace(homeOf(result.user.roles));
    } catch (err) {
      if (err instanceof ApiError && err.code === 'UNAUTHORIZED') setFormError('Sai tên đăng nhập hoặc mật khẩu');
      else setFormError(err instanceof Error ? err.message : 'Không đăng nhập được');
      setPending(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const errors: typeof fieldErrors = {};
    if (!username.trim()) errors.username = 'Nhập tên đăng nhập';
    if (!password) errors.password = 'Nhập mật khẩu';
    setFieldErrors(errors);
    if (errors.username || errors.password) return;
    // T0 + BR-AUTH-02: tài khoản đang có phiên khác → báo trước "Phiên cũ sẽ bị đóng".
    if (mode === 'mock' && sessionStore.hasOtherDemoSession(username)) {
      setConfirmReplace(true);
      return;
    }
    void doLogin();
  }

  function pickAccount(u: string) {
    setUsername(u);
    setPassword(DEMO_PASSWORD);
    setFieldErrors({});
    setFormError(null);
  }

  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header className="flex h-topbar items-center gap-3 border-b border-border bg-surface px-6">
        <span className="inline-flex size-10 items-center justify-center rounded-md bg-primary-900 text-text-inverse">
          <Pill aria-hidden className="size-6" />
        </span>
        <span className="leading-tight">
          <span className="block font-bold text-primary-900">HOGIA WMS</span>
          <span className="block text-caption text-text-muted">Quản lý Kho Nguyên liệu & Sản xuất Dược phẩm (GSP/GMP)</span>
        </span>
        <span className="flex-1" />
        <DataModeBadge mode={mode} />
      </header>

      <main className="flex flex-1 items-start justify-center px-6 py-8">
        <div className={cn('grid w-full grid-cols-[minmax(0,1fr)] gap-6', mode === 'mock' ? 'max-w-[1120px] min-[960px]:grid-cols-[minmax(0,440px)_minmax(0,1fr)]' : 'max-w-[520px]')}>
          <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5 rounded-lg border border-border bg-surface p-6 shadow-card">
            <div>
              <h1 className="text-h1">Đăng nhập</h1>
              <p className="mt-1 text-text-muted">Mỗi tài khoản chỉ 1 phiên hoạt động. Tự khóa sau 15 phút không thao tác.</p>
            </div>

            {DEMO_ALLOWED && API_ALLOWED && <ModeSwitch mode={mode} />}
            {mode === 'mock' ? (
              <Alert tone="warning" title="Chế độ Dữ liệu demo">
                Đăng nhập bằng tài khoản demo cục bộ, không gọi Backend. Mọi số liệu hiển thị là dữ liệu mẫu.
              </Alert>
            ) : (
              <ApiStatus key={healthKey} onRetry={() => setHealthKey((k) => k + 1)} />
            )}

            {formError && (
              <Alert tone="danger" title={formError}>
                {mode === 'api' && formError !== 'Sai tên đăng nhập hoặc mật khẩu'
                  ? DEMO_ALLOWED
                    ? 'Kiểm tra Backend hoặc chuyển sang Dữ liệu demo.'
                    : 'Kiểm tra kết nối tới Backend rồi thử lại.'
                  : null}
              </Alert>
            )}

            <TextField
              label="Tên đăng nhập"
              required
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              error={fieldErrors.username}
            />
            <PasswordField
              label="Mật khẩu"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrors.password}
            />
            <Button type="submit" size="lg" icon={LogIn} loading={pending} fullWidth className="mt-1">
              Đăng nhập
            </Button>
          </form>

          {mode === 'mock' && (
            <section aria-labelledby="demo-accounts" className="rounded-lg border border-border bg-surface p-6 shadow-card">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="demo-accounts" className="text-h2">
                  Tài khoản demo theo vai trò
                </h2>
                <p className="text-text-muted">
                  Mật khẩu chung: <code className="rounded-sm bg-surface-muted px-2 py-0.5 font-mono font-semibold text-text">{DEMO_PASSWORD}</code>
                </p>
              </div>
              <p className="mt-1 text-caption text-text-muted">6 vai trò theo DOCX §2 / BR-AUTH-01. Chạm một dòng để điền sẵn vào form.</p>
              <ul className="mt-4 divide-y divide-border rounded-md border border-border">
                {DEMO_ACCOUNTS.map((a) => {
                  const info = ROLE_INFO[a.roles[0]];
                  const DeviceIcon = info.home === '/tablet' ? Tablet : Monitor;
                  const selected = username === a.username;
                  return (
                    <li key={a.id}>
                      <button
                        type="button"
                        onClick={() => pickAccount(a.username)}
                        aria-pressed={selected}
                        className={cn(
                          'flex min-h-16 w-full items-center gap-4 px-4 py-2 text-left hover:bg-primary-50',
                          '[@media(min-width:1280px)]:min-h-12',
                          selected && 'bg-primary-50',
                        )}
                      >
                        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-surface-muted text-primary-700">
                          <DeviceIcon aria-hidden className="size-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-baseline gap-x-2">
                            <span className="font-semibold">{info.label}</span>
                            <code className="font-mono text-primary-700">{a.username}</code>
                            <span className="text-caption text-text-muted">· {info.device}</span>
                          </span>
                          <span className="block truncate text-caption text-text-muted">{info.duty}</span>
                        </span>
                        {selected && <CircleCheck aria-label="Đã chọn" className="size-5 shrink-0 text-primary-600" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-3 flex items-start gap-2 text-caption text-text-muted">
                <OctagonAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
                Ma trận phân quyền DOCX §8 là đề xuất, đang chờ Bên đặt hàng xác nhận.
              </p>
              <ResetDemoButton className="mt-3 min-h-touch rounded-md px-3 text-label text-primary-700 hover:bg-surface-muted" />
            </section>
          )}
        </div>
      </main>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface px-6 py-3 text-caption text-text-muted">
        <span>© Công ty TNHH Công nghệ và Thương mại Hồ Gia · Bản dựng GĐ1</span>
        {DEMO_ALLOWED && (
          <Link href="/dev/components" className="inline-flex items-center gap-1.5 font-semibold text-primary-700 hover:underline">
            <LayoutGrid aria-hidden className="size-4" />
            Thư viện thành phần
          </Link>
        )}
      </footer>

      <ConfirmDialog
        open={confirmReplace}
        tone="warning"
        title="Phiên cũ sẽ bị đóng"
        confirmLabel="Tiếp tục"
        confirmVariant="primary"
        onConfirm={() => void doLogin()}
        onCancel={() => setConfirmReplace(false)}
      >
        Tài khoản <strong>{username.trim().toLowerCase()}</strong> đang đăng nhập ở thiết bị/tab khác. Tiếp tục sẽ đóng phiên đó (BR-AUTH-02);
        dữ liệu chưa lưu ở thiết bị kia có thể bị mất.
      </ConfirmDialog>
    </div>
  );
}
