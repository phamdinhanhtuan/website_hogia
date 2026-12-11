'use client';

import { useCallback, useState } from 'react';
import { authService } from '@/services/auth.service';
import { sessionStore } from './session-store';
import { useSession } from './use-session';

/**
 * Tải lại hẳn trang đăng nhập (không dùng router): Next 16 (cacheComponents) giữ các màn đã rời ở dạng ẩn
 * kèm state — trên Tablet dùng chung, người đăng nhập sau không được thấy/gửi dữ liệu nhập dở của người trước.
 */
export function goToLoginHard(): void {
  window.location.replace('/login');
}

/** Đăng xuất: báo Backend đóng phiên (chế độ API), xóa phiên tab này, về màn đăng nhập. */
export function useLogout() {
  const { mode } = useSession();
  const [pending, setPending] = useState(false);
  const logout = useCallback(async () => {
    setPending(true);
    try {
      await authService(mode).logout(sessionStore.getToken());
    } catch {
      // Phiên phía máy chủ có thể đã hết hạn — vẫn đăng xuất phía trình duyệt.
    } finally {
      sessionStore.clear();
      goToLoginHard();
    }
  }, [mode]);
  return { logout, pending };
}
