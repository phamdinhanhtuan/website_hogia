import type { LucideIcon } from 'lucide-react';
import {
  Camera,
  ClipboardCheck,
  KeyRound,
  LayoutDashboard,
  Microscope,
  MonitorSmartphone,
  PackageOpen,
  QrCode,
  Route,
  Scale,
  ScanLine,
  ScrollText,
  Search,
  ShieldCheck,
  Users,
  Warehouse,
  Factory,
} from 'lucide-react';
import { Role } from '@/types/auth';

/** Giai đoạn triển khai frontend (đã thống nhất ở báo cáo audit). */
export type Phase = 'GĐ1' | 'GĐ3' | 'GĐ4' | 'GĐ5' | 'GĐ6';

export interface ScreenDef {
  slug: string;
  /** Mã màn trong docs/design-system (T0–T9, P1–P5). */
  code: string;
  title: string;
  /** Mô tả ngắn hiển thị trên thẻ chức năng Tablet. */
  summary?: string;
  device: 'tablet' | 'pc';
  phase: Phase;
  wbs: string;
  /** Vai trò được thấy màn này — theo ma trận phân quyền DOCX §8 (đề xuất, chờ xác nhận). */
  roles: Role[];
  icon: LucideIcon;
}

const ALL_TABLET: Role[] = [Role.KIEM_HANG_CANG, Role.THU_KHO_1, Role.THU_KHO_2, Role.TRUONG_KHO, Role.QC];

export const TABLET_SCREENS: ScreenDef[] = [
  {
    slug: 'kiem-hang-cang',
    code: 'T1',
    title: 'Phiên kiểm tra hàng tại cảng',
    summary: 'Chụp chứng từ, đối soát AI, chốt phiên tại cảng',
    device: 'tablet',
    phase: 'GĐ3',
    wbs: 'WBS 2.1–2.4',
    roles: [Role.KIEM_HANG_CANG],
    icon: Camera,
  },
  {
    slug: 'nhap-kho',
    code: 'T2',
    title: 'Xác nhận nhập kho lớp 2',
    summary: 'Kiểm đếm số bao thực nhận và xác nhận nhập kho',
    device: 'tablet',
    phase: 'GĐ3',
    wbs: 'WBS 2.4',
    roles: [Role.THU_KHO_1, Role.THU_KHO_2],
    icon: ClipboardCheck,
  },
  {
    slug: 'boc-tach-in-tem',
    code: 'T3',
    title: 'Bóc tách lô & in tem QR',
    summary: 'Tách lô thành từng bao, in và dán tem QR',
    device: 'tablet',
    phase: 'GĐ4',
    wbs: 'WBS 3.1–3.3',
    roles: [Role.THU_KHO_1],
    icon: QrCode,
  },
  {
    slug: 'kiem-cheo',
    code: 'T4',
    title: 'Quét QR kiểm chéo',
    summary: 'Quét từng bao để đối chiếu với số tem đã in',
    device: 'tablet',
    phase: 'GĐ4',
    wbs: 'WBS 3.3',
    roles: [Role.THU_KHO_2],
    icon: ScanLine,
  },
  {
    slug: 'duyet-biet-tru',
    code: 'T5',
    title: 'Duyệt đối soát & chuyển biệt trữ QC',
    summary: 'Duyệt lô chuyển biệt trữ chờ kiểm nghiệm',
    device: 'tablet',
    phase: 'GĐ4',
    wbs: 'WBS 3.4–3.5',
    roles: [Role.TRUONG_KHO],
    icon: ShieldCheck,
  },
  {
    slug: 'kiem-nghiem',
    code: 'T6',
    title: 'Kiểm nghiệm QC',
    summary: 'Kết luận kiểm nghiệm: Đạt hoặc Không đạt',
    device: 'tablet',
    phase: 'GĐ4',
    wbs: 'WBS 3.4',
    roles: [Role.QC],
    icon: Microscope,
  },
  {
    slug: 'xuat-kho',
    code: 'T7',
    title: 'Xuất kho theo FEFO',
    summary: 'Lấy bao theo FEFO cho lệnh sản xuất',
    device: 'tablet',
    phase: 'GĐ4',
    wbs: 'WBS 3.5',
    roles: [Role.THU_KHO_1],
    icon: PackageOpen,
  },
  {
    slug: 'can-pha-che',
    code: 'T8',
    title: 'Cân pha chế & đóng gói',
    summary: 'Cân nguyên liệu theo định mức, đóng gói lô',
    device: 'tablet',
    phase: 'GĐ5',
    wbs: 'WBS 4.2–4.3',
    roles: [Role.THU_KHO_1],
    icon: Scale,
  },
  {
    slug: 'truy-xuat-nhanh',
    code: 'T9',
    title: 'Truy xuất nhanh',
    summary: 'Quét mã bao hoặc lô để xem nguồn gốc',
    device: 'tablet',
    phase: 'GĐ5',
    wbs: 'WBS 5.1',
    roles: [Role.THU_KHO_1, Role.TRUONG_KHO, Role.QC],
    icon: Search,
  },
];

export const PC_SCREENS: ScreenDef[] = [
  {
    slug: 'ton-kho',
    code: 'P1',
    title: 'Tồn kho & cảnh báo',
    device: 'pc',
    phase: 'GĐ6',
    wbs: 'WBS 5.1',
    roles: [Role.TRUONG_KHO, Role.QC, Role.ADMIN],
    icon: Warehouse,
  },
  {
    slug: 'phe-duyet',
    code: 'P3',
    title: 'Phê duyệt lô & ngoại lệ',
    device: 'pc',
    phase: 'GĐ6',
    wbs: 'WBS 3.4–3.5',
    roles: [Role.TRUONG_KHO, Role.ADMIN],
    icon: ShieldCheck,
  },
  {
    slug: 'truy-xuat',
    code: 'P2',
    title: 'Truy xuất 2 chiều',
    device: 'pc',
    phase: 'GĐ6',
    wbs: 'WBS 5.1',
    roles: [Role.TRUONG_KHO, Role.QC, Role.ADMIN],
    icon: Route,
  },
  {
    slug: 'lenh-san-xuat',
    code: 'P4',
    title: 'Lệnh sản xuất & BOM',
    device: 'pc',
    phase: 'GĐ6',
    wbs: 'WBS 4.1',
    roles: [Role.TRUONG_KHO, Role.ADMIN],
    icon: Factory,
  },
  {
    slug: 'nguoi-dung',
    code: 'P5',
    title: 'Người dùng & vai trò',
    device: 'pc',
    phase: 'GĐ6',
    wbs: 'WBS 1.2',
    roles: [Role.ADMIN],
    icon: Users,
  },
  {
    slug: 'phien-lam-viec',
    code: 'P5',
    title: 'Phiên làm việc',
    device: 'pc',
    phase: 'GĐ6',
    wbs: 'WBS 1.2',
    roles: [Role.ADMIN],
    icon: MonitorSmartphone,
  },
  {
    slug: 'api-key',
    code: 'P5',
    title: 'API Key',
    device: 'pc',
    phase: 'GĐ6',
    wbs: 'WBS 1.3',
    roles: [Role.ADMIN],
    icon: KeyRound,
  },
  {
    slug: 'audit-log',
    code: 'P5',
    title: 'Audit log',
    device: 'pc',
    phase: 'GĐ6',
    wbs: 'WBS 1.2',
    roles: [Role.ADMIN],
    icon: ScrollText,
  },
];

/** Trang chủ PC (Tổng quan) — xem trước P1 bằng dữ liệu demo. */
export const PC_HOME = {
  title: 'Tổng quan',
  icon: LayoutDashboard,
  roles: [Role.TRUONG_KHO, Role.QC, Role.ADMIN],
};

export const TABLET_HOME_ROLES = ALL_TABLET;

export function findScreen(device: 'tablet' | 'pc', slug: string): ScreenDef | undefined {
  return (device === 'tablet' ? TABLET_SCREENS : PC_SCREENS).find((s) => s.slug === slug);
}

export function screensFor(device: 'tablet' | 'pc', roles: Role[]): ScreenDef[] {
  return (device === 'tablet' ? TABLET_SCREENS : PC_SCREENS).filter((s) =>
    s.roles.some((r) => roles.includes(r)),
  );
}
