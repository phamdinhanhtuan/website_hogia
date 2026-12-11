/**
 * Kho trạng thái phiên phía trình duyệt (dùng với useSyncExternalStore).
 *
 * - BR-AUTH-03: không thao tác IDLE_TIMEOUT_MS (15 phút) → KHÓA phiên (không đăng xuất):
 *   màn khóa phủ lên trên, nội dung đang nhập dở vẫn giữ nguyên bên dưới.
 * - BR-AUTH-02 (chế độ demo): sổ phiên dùng chung giữa các tab (localStorage). Đăng nhập cùng
 *   tài khoản ở tab khác → tab cũ chuyển "replaced". Chế độ API do Backend quyết định (SESSION_REPLACED).
 * - Phiên của từng tab lưu ở sessionStorage → tải lại trang không mất phiên, đóng tab thì mất.
 * - Ngưỡng khóa = min(IDLE_TIMEOUT_MS, thời gian rảnh Backend trả về khi đăng nhập): client không bao giờ
 *   coi phiên còn hiệu lực khi máy chủ đã hết hạn.
 */
import { API_ALLOWED, DEFAULT_DATA_MODE, DEMO_ALLOWED, IDLE_TIMEOUT_MS, type DataMode } from '@/lib/config';
import type { SessionUser } from '@/types/auth';

export type SessionStatus = 'unknown' | 'anonymous' | 'active' | 'locked' | 'replaced';
export type LockReason = 'idle' | 'server-expired';

export interface SessionSnapshot {
  status: SessionStatus;
  user: SessionUser | null;
  mode: DataMode;
  lockReason: LockReason | null;
  /** Ngưỡng khóa phiên đang áp dụng (ms). */
  idleTimeoutMs: number;
}

interface Persisted {
  sid: string;
  user: SessionUser;
  mode: DataMode;
  token: string | null;
  locked: boolean;
  lockReason: LockReason | null;
  lastActivity: number;
  /** Ngưỡng khóa (ms) = min(cấu hình client, Backend). */
  idleTimeoutMs: number;
  /** Phiên đã bị thay thế/đóng — lưu lại để tải lại trang (F5) không "sống lại" với token đã chết. */
  replaced: boolean;
}

const SESSION_KEY = 'hogia.session.v1';
/** Sổ phiên demo: username → { sid, lastActivity } (chia sẻ giữa các tab). */
const REGISTRY_KEY = 'hogia.demo.sessions.v1';
const PERSIST_THROTTLE_MS = 5_000;

type Registry = Record<string, { sid: string; lastActivity: number }>;

const SERVER_SNAPSHOT: SessionSnapshot = {
  status: 'unknown',
  user: null,
  mode: DEFAULT_DATA_MODE,
  lockReason: null,
  idleTimeoutMs: IDLE_TIMEOUT_MS,
};

let loaded = false;
let current: Persisted | null = null;
let snapshot: SessionSnapshot = SERVER_SNAPSHOT;
let lastPersist = 0;
const listeners = new Set<() => void>();

function readJson<T>(storage: Storage, key: string): T | null {
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function readRegistry(): Registry {
  return readJson<Registry>(localStorage, REGISTRY_KEY) ?? {};
}

function writeRegistry(reg: Registry): void {
  localStorage.setItem(REGISTRY_KEY, JSON.stringify(reg));
}

function persist(): void {
  lastPersist = Date.now();
  if (current) sessionStorage.setItem(SESSION_KEY, JSON.stringify(current));
  else sessionStorage.removeItem(SESSION_KEY);
}

function recompute(): void {
  if (!current) {
    snapshot = { status: 'anonymous', user: null, mode: DEFAULT_DATA_MODE, lockReason: null, idleTimeoutMs: IDLE_TIMEOUT_MS };
  } else {
    snapshot = {
      status: current.replaced ? 'replaced' : current.locked ? 'locked' : 'active',
      user: current.user,
      mode: current.mode,
      lockReason: current.lockReason,
      idleTimeoutMs: current.idleTimeoutMs,
    };
  }
  listeners.forEach((l) => l());
}

/** Phiên demo của tab này đã bị tab/thiết bị khác thay thế chưa (BR-AUTH-02). */
function isReplacedInRegistry(p: Persisted): boolean {
  if (p.mode !== 'mock') return false;
  const entry = readRegistry()[p.user.username];
  return !!entry && entry.sid !== p.sid;
}

function markReplacedInternal(): void {
  if (!current || current.replaced) return;
  current.replaced = true;
  persist();
  recompute();
}

function onStorage(e: StorageEvent): void {
  if (e.key !== REGISTRY_KEY || !current || current.replaced) return;
  if (isReplacedInRegistry(current)) markReplacedInternal();
}

/** Ngưỡng khóa hợp lệ: số nguyên dương, không vượt cấu hình client. */
function effectiveIdleMs(serverMs: number | undefined): number {
  return serverMs !== undefined && Number.isSafeInteger(serverMs) && serverMs > 0 ? Math.min(IDLE_TIMEOUT_MS, serverMs) : IDLE_TIMEOUT_MS;
}

function ensureLoaded(): void {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  current = readJson<Persisted>(sessionStorage, SESSION_KEY);
  // Phiên còn sót của nguồn dữ liệu mà bản dựng này không cho phép (demo ở bản "api", API ở bản "demo") → bỏ.
  if (current && ((current.mode === 'mock' && !DEMO_ALLOWED) || (current.mode === 'api' && !API_ALLOWED))) {
    current = null;
    persist();
  }
  if (current) {
    current.idleTimeoutMs = effectiveIdleMs(current.idleTimeoutMs);
    current.replaced = current.replaced === true || isReplacedInRegistry(current);
    if (!current.replaced && !current.locked && Date.now() - current.lastActivity >= current.idleTimeoutMs) {
      current.locked = true;
      current.lockReason = 'idle';
    }
    persist();
  }
  window.addEventListener('storage', onStorage);
  recompute();
}

/** P5 — danh sách phiên demo đang hoạt động (sổ phiên localStorage). */
export function listDemoSessions(): { username: string; lastActivity: number }[] {
  return Object.entries(readRegistry())
    .filter(([, v]) => !v.sid.startsWith('closed:'))
    .map(([username, v]) => ({ username, lastActivity: v.lastActivity }))
    .sort((a, b) => b.lastActivity - a.lastActivity);
}

/** Phiên của tài khoản này bị Admin đóng (P5) chứ không phải bị đăng nhập nơi khác? Trả về tài khoản Admin. */
export function closedByAdmin(username: string): string | null {
  const sid = readRegistry()[username]?.sid;
  return sid?.startsWith('closed:') ? sid.slice('closed:'.length) : null;
}

/** P5 — Admin đóng phiên: tab đang dùng phiên đó nhận sự kiện storage và bị đóng (BR-AUTH-02). */
export function closeDemoSession(username: string, by: string): void {
  const reg = readRegistry();
  if (!reg[username]) return;
  reg[username] = { sid: `closed:${by}`, lastActivity: Date.now() };
  writeRegistry(reg);
}

export const sessionStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot(): SessionSnapshot {
    ensureLoaded();
    return snapshot;
  },
  getServerSnapshot(): SessionSnapshot {
    return SERVER_SNAPSHOT;
  },

  getToken(): string | null {
    return current?.token ?? null;
  },

  /** Phiên demo khác của cùng tài khoản còn hoạt động trong 15 phút gần nhất? (T0: dialog "Phiên cũ sẽ bị đóng") */
  hasOtherDemoSession(username: string): boolean {
    const entry = readRegistry()[username.trim().toLowerCase()];
    if (!entry || entry.sid === current?.sid || entry.sid.startsWith('closed:')) return false; // phiên Admin đã đóng không còn hoạt động
    return Date.now() - entry.lastActivity < IDLE_TIMEOUT_MS;
  },

  /** Bắt đầu phiên. `idleTimeoutMs`: thời gian rảnh Backend trả về khi đăng nhập (docs/05 §5 /auth/login). */
  start(input: { user: SessionUser; mode: DataMode; token: string | null; idleTimeoutMs?: number }): void {
    ensureLoaded();
    const sid = crypto.randomUUID();
    const { idleTimeoutMs, ...rest } = input;
    current = {
      sid,
      ...rest,
      locked: false,
      lockReason: null,
      lastActivity: Date.now(),
      idleTimeoutMs: effectiveIdleMs(idleTimeoutMs),
      replaced: false,
    };
    if (input.mode === 'mock') {
      const reg = readRegistry();
      reg[input.user.username] = { sid, lastActivity: current.lastActivity };
      writeRegistry(reg); // tab cũ nhận sự kiện storage → "replaced"
    }
    persist();
    recompute();
  },

  /** Đăng xuất / thoát phiên của tab này. */
  clear(): void {
    if (current?.mode === 'mock' && !current.replaced) {
      const reg = readRegistry();
      if (reg[current.user.username]?.sid === current.sid) {
        delete reg[current.user.username];
        writeRegistry(reg);
      }
    }
    current = null;
    persist();
    recompute();
  },

  lock(reason: LockReason): void {
    if (!current || current.locked) return;
    current.locked = true;
    current.lockReason = reason;
    persist();
    recompute();
  },

  /** Mở khóa sau khi xác thực lại mật khẩu. Chế độ API: nhận token mới. */
  unlock(token: string | null): void {
    if (!current) return;
    current.locked = false;
    current.lockReason = null;
    current.token = token ?? current.token;
    current.lastActivity = Date.now();
    persist();
    recompute();
  },

  markReplaced(): void {
    markReplacedInternal();
  },

  /**
   * Ghi nhận thao tác người dùng (gọi từ sự kiện chạm/phím).
   * Đã quá ngưỡng rảnh mà bộ đếm định kỳ chưa kịp chạy (máy ngủ, PWA bị treo) → KHÓA, không gia hạn (BR-AUTH-03).
   */
  touch(now = Date.now()): void {
    if (!current || current.locked || current.replaced) return;
    if (now - current.lastActivity >= current.idleTimeoutMs) {
      sessionStore.lock('idle');
      return;
    }
    current.lastActivity = now;
    if (now - lastPersist >= PERSIST_THROTTLE_MS) {
      persist();
      if (current.mode === 'mock') {
        const reg = readRegistry();
        const entry = reg[current.user.username];
        if (entry?.sid === current.sid) {
          entry.lastActivity = now;
          writeRegistry(reg);
        }
      }
    }
  },

  lastActivity(): number {
    return current?.lastActivity ?? 0;
  },

  /** Kiểm tra định kỳ: quá ngưỡng rảnh không thao tác → khóa (BR-AUTH-03). */
  checkIdle(now = Date.now()): void {
    if (current && !current.locked && !current.replaced && now - current.lastActivity >= current.idleTimeoutMs) {
      sessionStore.lock('idle');
    }
  },
};
