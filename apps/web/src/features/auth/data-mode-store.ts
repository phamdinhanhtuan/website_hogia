/**
 * Chế độ dữ liệu chọn trên màn đăng nhập: "mock" (Dữ liệu demo) hoặc "api" (Backend thật).
 * Mặc định theo NEXT_PUBLIC_DATA_MODE; lựa chọn của người dùng lưu ở localStorage.
 * Bản dựng "api" luôn là "api", bản dựng "demo" luôn là "mock"; cả hai bỏ qua lựa chọn đã lưu.
 */
import { API_ALLOWED, DEFAULT_DATA_MODE, DEMO_ALLOWED, type DataMode } from '@/lib/config';

const KEY = 'hogia.dataMode';
const listeners = new Set<() => void>();

export const dataModeStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot(): DataMode {
    if (!DEMO_ALLOWED) return 'api';
    if (!API_ALLOWED) return 'mock';
    const v = localStorage.getItem(KEY);
    return v === 'api' || v === 'mock' ? v : DEFAULT_DATA_MODE;
  },
  getServerSnapshot(): DataMode {
    return DEFAULT_DATA_MODE;
  },
  set(mode: DataMode): void {
    if (!DEMO_ALLOWED || !API_ALLOWED) return;
    localStorage.setItem(KEY, mode);
    listeners.forEach((l) => l());
  },
};
