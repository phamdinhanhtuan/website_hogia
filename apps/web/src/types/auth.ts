/**
 * Vai trò — khớp apps/api/src/common/constants/roles.ts (BR-AUTH-01, DOCX §2).
 * API_READONLY là tài khoản tích hợp, không đăng nhập giao diện.
 */
export enum Role {
  KIEM_HANG_CANG = 'KIEM_HANG_CANG',
  THU_KHO_1 = 'THU_KHO_1',
  THU_KHO_2 = 'THU_KHO_2',
  TRUONG_KHO = 'TRUONG_KHO',
  QC = 'QC',
  ADMIN = 'ADMIN',
}

export interface SessionUser {
  id: string;
  username: string;
  fullName: string;
  roles: Role[];
}

/** Kết quả đăng nhập — khớp AuthService.login() của backend. */
export interface LoginResult {
  accessToken: string | null;
  user: SessionUser;
  idleTimeoutSeconds: number;
}
