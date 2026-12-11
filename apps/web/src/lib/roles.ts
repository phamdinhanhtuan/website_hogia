import { Role } from '@/types/auth';

export interface RoleInfo {
  label: string;
  /** Thiết bị theo DOCX §2. */
  device: 'Tablet' | 'PC' | 'PC/Tablet';
  /** Giao diện mở sau khi đăng nhập. */
  home: '/tablet' | '/pc';
  duty: string;
}

/** DOCX §2 — Các tác nhân. */
export const ROLE_INFO: Record<Role, RoleInfo> = {
  [Role.KIEM_HANG_CANG]: {
    label: 'Kiểm hàng cảng',
    device: 'Tablet',
    home: '/tablet',
    duty: 'Chụp chứng từ, đối soát OCR, chốt phiên kiểm lần 1',
  },
  [Role.THU_KHO_1]: {
    label: 'Thủ kho 1',
    device: 'Tablet',
    home: '/tablet',
    duty: 'Kiểm đếm lần 2, bóc tách lô, in và dán tem QR, xuất kho, cân pha chế',
  },
  [Role.THU_KHO_2]: {
    label: 'Thủ kho 2',
    device: 'Tablet',
    home: '/tablet',
    duty: 'Quét QR từng bao để kiểm chéo lần 2',
  },
  [Role.TRUONG_KHO]: {
    label: 'Trưởng kho',
    device: 'PC/Tablet',
    home: '/pc',
    duty: 'Duyệt lô chuyển Biệt trữ QC, duyệt yêu cầu xuất ngoại lệ',
  },
  [Role.QC]: {
    label: 'QC',
    device: 'PC/Tablet',
    home: '/pc',
    duty: 'Kết luận chất lượng lô: Đạt hoặc Không đạt',
  },
  [Role.ADMIN]: {
    label: 'Admin',
    device: 'PC',
    home: '/pc',
    duty: 'Quản lý người dùng, vai trò, API key, xem audit',
  },
};

export function primaryRole(roles: Role[]): Role {
  return roles[0];
}

export function roleLabel(roles: Role[]): string {
  return roles.map((r) => ROLE_INFO[r].label).join(', ');
}

export function homeOf(roles: Role[]): '/tablet' | '/pc' {
  return ROLE_INFO[primaryRole(roles)].home;
}

export function hasAnyRole(userRoles: Role[], allowed: Role[]): boolean {
  return userRoles.some((r) => allowed.includes(r));
}
