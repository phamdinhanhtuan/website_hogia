/**
 * Dịch vụ xác thực, tách 2 bản cài đặt:
 * - apiAuth:  gọi Backend thật (POST /auth/login, /auth/logout, /auth/heartbeat — docs/05 §5).
 * - mockAuth: tài khoản demo cục bộ, KHÔNG gọi mạng. Luôn hiển thị nhãn "Dữ liệu demo".
 */
import { API_ALLOWED, DEMO_ALLOWED, IDLE_TIMEOUT_MS, type DataMode } from '@/lib/config';
import { DEMO_PASSWORD, findDemoAccount } from '@/mocks/demo-accounts';
import { Role, type LoginResult, type SessionUser } from '@/types/auth';
import { ApiError, apiRequest } from './api-client';

export interface AuthService {
  login(username: string, password: string): Promise<LoginResult>;
  logout(token: string | null): Promise<void>;
  heartbeat(token: string | null): Promise<void>;
}

const UI_ROLES = new Set<string>(Object.values(Role));

interface ApiLoginData {
  accessToken: string;
  user: { id: string; username: string; fullName: string; roles: string[] };
  idleTimeoutSeconds: number;
}

const apiAuth: AuthService = {
  async login(username, password) {
    const data = await apiRequest<ApiLoginData>('/auth/login', {
      method: 'POST',
      body: { username, password },
      skipSessionEvents: true,
    });
    const roles = data.user.roles.filter((r): r is Role => UI_ROLES.has(r));
    if (roles.length === 0) {
      throw new ApiError('FORBIDDEN_ROLE', 'Tài khoản không có vai trò dùng giao diện.', 403);
    }
    const user: SessionUser = { ...data.user, roles };
    return { accessToken: data.accessToken, user, idleTimeoutSeconds: data.idleTimeoutSeconds };
  },
  async logout(token) {
    await apiRequest<void>('/auth/logout', { method: 'POST', token, skipSessionEvents: true });
  },
  async heartbeat(token) {
    await apiRequest<{ ok: true }>('/auth/heartbeat', { method: 'POST', token });
  },
};

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const mockAuth: AuthService = {
  async login(username, password) {
    await delay(450);
    const account = findDemoAccount(username);
    if (!account || password !== DEMO_PASSWORD) {
      // Thông báo chung, không lộ tài khoản có tồn tại hay không (giống Backend)
      throw new ApiError('UNAUTHORIZED', 'Sai tên đăng nhập hoặc mật khẩu', 401);
    }
    return { accessToken: null, user: account, idleTimeoutSeconds: IDLE_TIMEOUT_MS / 1000 };
  },
  async logout() {
    await delay(150);
  },
  async heartbeat() {
    // Chế độ demo: không có phiên phía máy chủ.
  },
};

/** Bản dựng "api" luôn dùng Backend, bản dựng "demo" luôn dùng tài khoản demo — bất kể nơi gọi truyền gì. */
export function authService(mode: DataMode): AuthService {
  if (!DEMO_ALLOWED) return apiAuth;
  if (!API_ALLOWED) return mockAuth;
  return mode === 'api' ? apiAuth : mockAuth;
}

export type ApiHealth = { status: 'ok' } | { status: 'down'; message: string };

/** Kiểm tra Backend có chạy không (GET /health). */
export async function checkApiHealth(signal?: AbortSignal): Promise<ApiHealth> {
  try {
    await apiRequest<unknown>('/health', { signal, skipSessionEvents: true });
    return { status: 'ok' };
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') throw e;
    return { status: 'down', message: e instanceof Error ? e.message : 'Không rõ lỗi' };
  }
}
