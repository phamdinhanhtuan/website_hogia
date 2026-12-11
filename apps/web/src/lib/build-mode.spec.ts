/**
 * Kiểu bản dựng NEXT_PUBLIC_DATA_MODE (src/lib/config.ts): mock (dev) | api (môi trường thật) | demo (trang trình diễn).
 * Mỗi test nạp lại module với biến môi trường tương ứng — giống một lần `next build` riêng.
 */
type Modules = {
  config: typeof import('./config');
  dataMode: typeof import('@/features/auth/data-mode-store');
  auth: typeof import('@/services/auth.service');
};

const ORIGINAL = process.env.NEXT_PUBLIC_DATA_MODE;

Object.assign(globalThis, { localStorage: window.localStorage, sessionStorage: window.sessionStorage });

function build(mode: string | undefined): Modules {
  if (mode === undefined) delete process.env.NEXT_PUBLIC_DATA_MODE;
  else process.env.NEXT_PUBLIC_DATA_MODE = mode;
  let mods: Modules | undefined;
  jest.isolateModules(() => {
    mods = {
      config: jest.requireActual('./config'),
      dataMode: jest.requireActual('@/features/auth/data-mode-store'),
      auth: jest.requireActual('@/services/auth.service'),
    };
  });
  return mods!;
}

beforeEach(() => window.localStorage.clear());

afterAll(() => {
  if (ORIGINAL === undefined) delete process.env.NEXT_PUBLIC_DATA_MODE;
  else process.env.NEXT_PUBLIC_DATA_MODE = ORIGINAL;
});

describe('Kiểu bản dựng', () => {
  it('mock (mặc định): chọn được cả demo và Backend, mặc định demo, lựa chọn được lưu', () => {
    const { config, dataMode, auth } = build(undefined);
    expect([config.DEMO_ALLOWED, config.API_ALLOWED]).toEqual([true, true]);
    expect(dataMode.dataModeStore.getSnapshot()).toBe('mock');
    dataMode.dataModeStore.set('api');
    expect(dataMode.dataModeStore.getSnapshot()).toBe('api');
    expect(auth.authService('api')).not.toBe(auth.authService('mock'));
  });

  it('api: chỉ Backend, bỏ qua lựa chọn "mock" đã lưu', () => {
    window.localStorage.setItem('hogia.dataMode', 'mock');
    const { config, dataMode, auth } = build('api');
    expect([config.DEMO_ALLOWED, config.API_ALLOWED]).toEqual([false, true]);
    expect(dataMode.dataModeStore.getSnapshot()).toBe('api');
    expect(auth.authService('mock')).toBe(auth.authService('api'));
  });

  it('demo: chỉ Dữ liệu demo, bỏ qua lựa chọn "api" đã lưu và không cho đổi', () => {
    window.localStorage.setItem('hogia.dataMode', 'api');
    const { config, dataMode, auth } = build('demo');
    expect([config.DEMO_ALLOWED, config.API_ALLOWED]).toEqual([true, false]);
    expect(dataMode.dataModeStore.getSnapshot()).toBe('mock');
    dataMode.dataModeStore.set('api');
    expect(dataMode.dataModeStore.getSnapshot()).toBe('mock');
    expect(auth.authService('api')).toBe(auth.authService('mock'));
  });
});
