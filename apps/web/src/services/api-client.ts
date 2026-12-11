/**
 * HTTP client gọi Backend thật (chế độ "api"). Đọc đúng response chuẩn docs/05 §2.
 */
import { API_BASE_URL, REQUEST_TIMEOUT_MS } from '@/lib/config';
import type { ApiErrorBody, ApiSuccess } from '@/types/api';

export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status: number,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Lắng nghe lỗi phiên (401) để khóa phiên / báo đăng nhập nơi khác. */
type SessionErrorListener = (error: ApiError) => void;
let sessionErrorListener: SessionErrorListener | null = null;
export function onSessionError(listener: SessionErrorListener | null): void {
  sessionErrorListener = listener;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string | null;
  signal?: AbortSignal;
  /** Không phát sự kiện lỗi phiên (dùng cho chính lệnh đăng nhập). */
  skipSessionEvents?: boolean;
}

function isErrorBody(value: unknown): value is ApiErrorBody {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as { success?: unknown }).success === false &&
    typeof (value as { error?: unknown }).error === 'object'
  );
}

function timeoutError(): ApiError {
  return new ApiError('NETWORK_ERROR', `Máy chủ API không phản hồi sau ${REQUEST_TIMEOUT_MS / 1000} giây. Kiểm tra kết nối mạng rồi thử lại.`, 0);
}

/** Mọi yêu cầu đều có hạn chờ (Wi-Fi kho treo không làm kẹt nút); vẫn tôn trọng signal hủy của nơi gọi. */
function requestSignal(signal: AbortSignal | undefined): AbortSignal {
  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  return signal ? AbortSignal.any([signal, timeout]) : timeout;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: requestSignal(options.signal),
    });
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === 'AbortError') throw cause;
    if (cause instanceof DOMException && cause.name === 'TimeoutError') {
      throw timeoutError();
    }
    throw new ApiError(
      'NETWORK_ERROR',
      `Không kết nối được máy chủ API (${API_BASE_URL}).`,
      0,
    );
  }

  if (res.status === 204) return undefined as T;

  let payload: unknown = null;
  try {
    payload = await res.json();
  } catch (cause) {
    // Hết hạn chờ/bị hủy khi đang đọc nội dung: không coi là thành công với dữ liệu rỗng.
    if (cause instanceof DOMException && cause.name === 'AbortError') throw cause;
    if (cause instanceof DOMException && cause.name === 'TimeoutError') {
      throw timeoutError();
    }
    payload = null;
  }

  if (!res.ok || isErrorBody(payload)) {
    const err = isErrorBody(payload)
      ? new ApiError(payload.error.code, payload.error.message, res.status, payload.error.details)
      : new ApiError(res.status === 401 ? 'UNAUTHORIZED' : 'INTERNAL_ERROR', `Lỗi máy chủ (HTTP ${res.status}).`, res.status);
    if (res.status === 401 && !options.skipSessionEvents) sessionErrorListener?.(err);
    throw err;
  }

  if (payload && typeof payload === 'object' && (payload as ApiSuccess<T>).success === true) {
    return (payload as ApiSuccess<T>).data;
  }
  return payload as T;
}
