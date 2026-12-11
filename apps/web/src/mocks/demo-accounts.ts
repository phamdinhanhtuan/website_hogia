/**
 * TÀI KHOẢN DEMO — chỉ dùng ở chế độ "Dữ liệu demo" (NEXT_PUBLIC_DATA_MODE=mock).
 * Không phải tài khoản thật, không tồn tại trong database Backend.
 * 6 vai trò theo BR-AUTH-01 / DOCX §2.
 */
import { Role, type SessionUser } from '@/types/auth';

/** Mật khẩu chung cho mọi tài khoản demo (hiển thị công khai trên màn đăng nhập ở chế độ demo). */
export const DEMO_PASSWORD = 'HoGia@2026';

export const DEMO_ACCOUNTS: SessionUser[] = [
  { id: 'demo-u01', username: 'kiemcang', fullName: 'Trần Văn Hải', roles: [Role.KIEM_HANG_CANG] },
  { id: 'demo-u02', username: 'thukho1', fullName: 'Nguyễn Thị Lan', roles: [Role.THU_KHO_1] },
  { id: 'demo-u03', username: 'thukho2', fullName: 'Lê Minh Tuấn', roles: [Role.THU_KHO_2] },
  { id: 'demo-u04', username: 'truongkho', fullName: 'Phạm Quốc Bảo', roles: [Role.TRUONG_KHO] },
  { id: 'demo-u05', username: 'qc', fullName: 'Võ Thị Thu Hằng', roles: [Role.QC] },
  { id: 'demo-u06', username: 'admin', fullName: 'Đặng Hoàng Nam', roles: [Role.ADMIN] },
];

export function findDemoAccount(username: string): SessionUser | undefined {
  const u = username.trim().toLowerCase();
  return DEMO_ACCOUNTS.find((a) => a.username === u);
}
