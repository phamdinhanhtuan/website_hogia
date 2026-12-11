import { AsyncLocalStorage } from 'node:async_hooks';

/** Ngữ cảnh request, dùng cho audit (user, IP, thiết bị) mà không phải truyền tay qua mọi hàm. */
export interface RequestContext {
  requestId: string;
  userId?: string;
  sessionId?: string;
  ip?: string;
  device?: string;
}

const storage = new AsyncLocalStorage<RequestContext>();

export const requestContext = {
  run<T>(ctx: RequestContext, fn: () => T): T {
    return storage.run(ctx, fn);
  },
  get(): RequestContext | undefined {
    return storage.getStore();
  },
  /** Cập nhật ngữ cảnh hiện tại (VD: sau khi guard xác thực xong user). */
  set(partial: Partial<RequestContext>): void {
    const s = storage.getStore();
    if (s) Object.assign(s, partial);
  },
};
