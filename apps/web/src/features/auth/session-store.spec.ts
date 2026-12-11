/**
 * Kho phiên phía trình duyệt — BR-AUTH-02 (1 phiên/tài khoản), BR-AUTH-03 (khóa sau thời gian rảnh).
 * Mỗi test nạp lại module (giống tải lại trang) trên cùng localStorage/sessionStorage giả lập.
 */
import { Role, type SessionUser } from '@/types/auth';

type Store = typeof import('./session-store');

const MIN = 60_000;
const USER: SessionUser = { id: 'u1', username: 'thukho1', fullName: 'Thủ kho 1', roles: [Role.THU_KHO_1] };

// session-store dùng localStorage/sessionStorage như trên trình duyệt (biến toàn cục).
Object.assign(globalThis, { localStorage: window.localStorage, sessionStorage: window.sessionStorage });

/** Nạp module mới (mô phỏng F5 / tab mới), giữ nguyên dữ liệu lưu trữ. */
function load(): Store {
  let mod: Store | undefined;
  jest.isolateModules(() => {
    mod = jest.requireActual<Store>('./session-store');
  });
  return mod!;
}

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  jest.useFakeTimers({ now: new Date('2026-12-10T08:00:00+07:00') });
});

afterEach(() => {
  jest.useRealTimers();
});

describe('BR-AUTH-03 — khóa phiên khi rảnh', () => {
  it('chạm đầu tiên sau khi đã quá ngưỡng rảnh → KHÓA, không gia hạn phiên', () => {
    const { sessionStore } = load();
    sessionStore.start({ user: USER, mode: 'mock', token: null });
    const t0 = sessionStore.lastActivity();

    sessionStore.touch(t0 + 20 * MIN); // máy ngủ 20 phút, bộ đếm định kỳ bị treo

    expect(sessionStore.getSnapshot().status).toBe('locked');
    expect(sessionStore.getSnapshot().lockReason).toBe('idle');
    expect(sessionStore.lastActivity()).toBe(t0);
  });

  it('chạm trước ngưỡng → gia hạn bình thường', () => {
    const { sessionStore } = load();
    sessionStore.start({ user: USER, mode: 'mock', token: null });
    const t0 = sessionStore.lastActivity();

    sessionStore.touch(t0 + 14 * MIN);
    sessionStore.checkIdle(t0 + 20 * MIN);

    expect(sessionStore.getSnapshot().status).toBe('active');
  });

  it('ngưỡng khóa = min(cấu hình client 15 phút, thời gian rảnh Backend)', () => {
    const { sessionStore } = load();
    sessionStore.start({ user: USER, mode: 'api', token: 't', idleTimeoutMs: 5 * MIN });
    const t0 = sessionStore.lastActivity();
    expect(sessionStore.getSnapshot().idleTimeoutMs).toBe(5 * MIN);
    sessionStore.checkIdle(t0 + 5 * MIN);
    expect(sessionStore.getSnapshot().status).toBe('locked');

    const again = load();
    again.sessionStore.start({ user: USER, mode: 'api', token: 't', idleTimeoutMs: 60 * MIN });
    expect(again.sessionStore.getSnapshot().idleTimeoutMs).toBe(15 * MIN);
  });

  it('giá trị rảnh không hợp lệ từ Backend bị bỏ qua', () => {
    const { sessionStore } = load();
    sessionStore.start({ user: USER, mode: 'api', token: 't', idleTimeoutMs: Number.NaN });
    expect(sessionStore.getSnapshot().idleTimeoutMs).toBe(15 * MIN);
  });

  it('tải lại trang sau khi quá ngưỡng → vào thẳng trạng thái khóa', () => {
    load().sessionStore.start({ user: USER, mode: 'mock', token: null });
    jest.setSystemTime(Date.now() + 16 * MIN);

    expect(load().sessionStore.getSnapshot().status).toBe('locked');
  });
});

describe('BR-AUTH-02 — phiên bị thay thế', () => {
  it('trạng thái "replaced" được lưu: tải lại trang không làm phiên sống lại với token đã chết', () => {
    const first = load();
    first.sessionStore.start({ user: USER, mode: 'api', token: 'token-cu' });
    first.sessionStore.markReplaced();
    expect(first.sessionStore.getSnapshot().status).toBe('replaced');

    expect(load().sessionStore.getSnapshot().status).toBe('replaced');
  });

  it('đăng nhập cùng tài khoản ở tab khác (demo) → tab cũ "replaced"; dọn tab cũ không xóa phiên mới', () => {
    const oldTab = load();
    oldTab.sessionStore.start({ user: USER, mode: 'mock', token: null });
    const oldSession = window.sessionStorage.getItem('hogia.session.v1');

    // Tab mới: sessionStorage riêng, sổ phiên localStorage chung.
    window.sessionStorage.clear();
    const newTab = load();
    newTab.sessionStore.start({ user: USER, mode: 'mock', token: null });
    const registryAfterNewLogin = window.localStorage.getItem('hogia.demo.sessions.v1');

    // Tab cũ tải lại → phát hiện sid trong sổ phiên đã khác.
    window.sessionStorage.setItem('hogia.session.v1', oldSession!);
    const reloadedOld = load();
    expect(reloadedOld.sessionStore.getSnapshot().status).toBe('replaced');

    reloadedOld.sessionStore.clear();
    expect(window.localStorage.getItem('hogia.demo.sessions.v1')).toBe(registryAfterNewLogin);
    expect(reloadedOld.sessionStore.getSnapshot().status).toBe('anonymous');
  });

  it('Admin đóng phiên (P5) → nhận diện được người đóng', () => {
    const { sessionStore, closeDemoSession, closedByAdmin, listDemoSessions } = load();
    sessionStore.start({ user: USER, mode: 'mock', token: null });
    expect(listDemoSessions().map((s) => s.username)).toEqual(['thukho1']);

    closeDemoSession('thukho1', 'admin');

    expect(closedByAdmin('thukho1')).toBe('admin');
    expect(listDemoSessions()).toEqual([]);
    expect(load().sessionStore.getSnapshot().status).toBe('replaced');
  });
});

describe('Đăng xuất', () => {
  it('xóa phiên của tab và mục của chính nó trong sổ phiên demo', () => {
    const { sessionStore, listDemoSessions } = load();
    sessionStore.start({ user: USER, mode: 'mock', token: null });

    sessionStore.clear();

    expect(sessionStore.getSnapshot().status).toBe('anonymous');
    expect(window.sessionStorage.getItem('hogia.session.v1')).toBeNull();
    expect(listDemoSessions()).toEqual([]);
  });
});
