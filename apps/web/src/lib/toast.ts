import { toast } from 'sonner';

/**
 * Toast theo 07-components-states: Thành công 3s, Thông tin 5s, Cảnh báo/Lỗi đến khi đóng.
 * Vị trí do <Toaster> của từng khung (Tablet trên-giữa, PC trên-phải).
 */
export const notify = {
  success: (title: string, description?: string) => toast.success(title, { description, duration: 3000 }),
  info: (title: string, description?: string) => toast.info(title, { description, duration: 5000 }),
  warning: (title: string, description?: string) => toast.warning(title, { description, duration: Infinity, closeButton: true }),
  error: (title: string, description?: string) => toast.error(title, { description, duration: Infinity, closeButton: true }),
};

/** Phản hồi rung khi quét trên Tablet (07 §Âm thanh/rung) — bỏ qua nếu thiết bị không hỗ trợ. */
export function vibrate(kind: 'ok' | 'error') {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(kind === 'ok' ? 60 : [120, 80, 120]);
  }
}
