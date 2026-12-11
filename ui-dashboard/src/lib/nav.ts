import {
  BellRing,
  Boxes,
  ClipboardCheck,
  Factory,
  FileClock,
  FlaskConical,
  GitBranch,
  KeyRound,
  LayoutDashboard,
  type LucideIcon,
  PackageCheck,
  QrCode,
  ScanLine,
  ScanText,
  Scale,
  Truck,
  Users,
} from "lucide-react";

export type NavLeaf = { title: string; href: string; icon: LucideIcon; wbs: string; badge?: string };
export type NavSection = { label: string; items: NavLeaf[] };

/** Menu bám theo 5 nhóm WBS. `wbs` để đối chiếu đầu việc khi nghiệm thu. */
export const NAV: NavSection[] = [
  {
    label: "Tổng quan",
    items: [
      { title: "Dashboard tồn kho", href: "/", icon: LayoutDashboard, wbs: "5.1" },
      { title: "Truy xuất 2 chiều", href: "/truy-xuat", icon: GitBranch, wbs: "5.1" },
    ],
  },
  {
    label: "Nhập hàng",
    items: [
      { title: "Kiểm hàng cảng (AI OCR)", href: "/nhap-hang/kiem-cang", icon: ScanText, wbs: "2.1–2.3" },
      { title: "Xác nhận nhập kho", href: "/nhap-hang/xac-nhan", icon: ClipboardCheck, wbs: "2.4", badge: "2" },
    ],
  },
  {
    label: "Kho QR",
    items: [
      { title: "Bóc tách & in tem", href: "/kho/boc-tach", icon: QrCode, wbs: "3.1–3.2" },
      { title: "Kiểm chéo TK1 · TK2", href: "/kho/kiem-cheo", icon: ScanLine, wbs: "3.3" },
      { title: "Duyệt & Biệt trữ QC", href: "/kho/duyet-qc", icon: FlaskConical, wbs: "3.4", badge: "3" },
      { title: "Xuất kho FEFO", href: "/kho/xuat-kho", icon: Truck, wbs: "3.5", badge: "1" },
      { title: "Cảnh báo hạn dùng", href: "/kho/canh-bao", icon: BellRing, wbs: "3.6" },
      { title: "Danh sách lô & bao", href: "/kho/lo-hang", icon: Boxes, wbs: "3.x" },
    ],
  },
  {
    label: "Sản xuất",
    items: [
      { title: "Lệnh sản xuất & BOM", href: "/san-xuat/lenh", icon: Factory, wbs: "4.1" },
      { title: "Cân bóc tách lẻ", href: "/san-xuat/can", icon: Scale, wbs: "4.2–4.3" },
      { title: "Khâu phụ & Đóng gói", href: "/san-xuat/dong-goi", icon: PackageCheck, wbs: "4.4" },
    ],
  },
  {
    label: "Quản trị",
    items: [
      { title: "Người dùng & phiên", href: "/quan-tri/nguoi-dung", icon: Users, wbs: "1.2" },
      { title: "Nhật ký hệ thống", href: "/quan-tri/nhat-ky", icon: FileClock, wbs: "1.3" },
      { title: "Cổng API & Xuất dữ liệu", href: "/quan-tri/api", icon: KeyRound, wbs: "1.4" },
    ],
  },
];

export const ALL_LEAVES = NAV.flatMap((s) => s.items);

export function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/** Nhóm menu chứa màn hình hiện tại, dùng làm nhãn nhỏ phía trên tiêu đề trang. */
export function sectionOf(pathname: string): NavSection | undefined {
  return NAV.find((s) => s.items.some((l) => isActive(pathname, l.href)));
}
