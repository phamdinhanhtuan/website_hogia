/**
 * DỮ LIỆU MẪU cho bản giao diện demo — không có backend.
 * Chỉ số lượng & khối lượng vật lý (WBS 1.2: không giá, không kế toán). Khối lượng = số nguyên gram.
 */
import { DEMO_TODAY, daysBetween, daysUntil } from "./dates";
import type { Grams } from "./weight";

/* ------------------------------------------------------------------ */
/* Vai trò & người dùng (WBS 1.2)                                       */
/* ------------------------------------------------------------------ */
export type RoleKey = "KIEM_CANG" | "THU_KHO_1" | "THU_KHO_2" | "TRUONG_KHO" | "QC" | "ADMIN";

export const ROLES: Record<RoleKey, { label: string; short: string; device: "Tablet" | "PC" | "PC + Tablet" }> = {
  KIEM_CANG: { label: "Kiểm hàng cảng", short: "KC", device: "Tablet" },
  THU_KHO_1: { label: "Thủ kho 1", short: "TK1", device: "Tablet" },
  THU_KHO_2: { label: "Thủ kho 2", short: "TK2", device: "Tablet" },
  TRUONG_KHO: { label: "Trưởng kho", short: "TrK", device: "PC + Tablet" },
  QC: { label: "QC", short: "QC", device: "PC + Tablet" },
  ADMIN: { label: "Admin", short: "AD", device: "PC" },
};

export type User = {
  id: string;
  name: string;
  username: string;
  role: RoleKey;
  session: "ACTIVE" | "LOCKED" | "OFFLINE";
  device: string;
  lastActive: string;
};

export const USERS: User[] = [
  { id: "u1", name: "Nguyễn Văn Hải", username: "hai.kc", role: "KIEM_CANG", session: "ACTIVE", device: "Tablet Cảng 01", lastActive: "2026-12-11T08:41" },
  { id: "u2", name: "Trần Thị Mai", username: "mai.tk1", role: "THU_KHO_1", session: "ACTIVE", device: "Tablet Kho A", lastActive: "2026-12-11T08:39" },
  { id: "u3", name: "Lê Minh Tuấn", username: "tuan.tk2", role: "THU_KHO_2", session: "LOCKED", device: "Tablet Kho B", lastActive: "2026-12-11T08:12" },
  { id: "u4", name: "Phạm Quốc Bảo", username: "bao.tk", role: "TRUONG_KHO", session: "ACTIVE", device: "PC Văn phòng kho", lastActive: "2026-12-11T08:43" },
  { id: "u5", name: "Đỗ Thu Hà", username: "ha.qc", role: "QC", session: "ACTIVE", device: "PC Phòng QC", lastActive: "2026-12-11T08:30" },
  { id: "u6", name: "Vũ Đức Anh", username: "anh.admin", role: "ADMIN", session: "OFFLINE", device: "—", lastActive: "2026-12-10T17:05" },
  { id: "u7", name: "Hoàng Thị Lan", username: "lan.tk1", role: "THU_KHO_1", session: "OFFLINE", device: "—", lastActive: "2026-12-10T16:48" },
];

export const CURRENT_USER = USERS[3];

/** Ma trận quyền (đọc/ghi) hiển thị trên màn Người dùng & vai trò. */
export const PERMISSIONS: { module: string; access: Record<RoleKey, "" | "Xem" | "Thao tác" | "Duyệt"> }[] = [
  { module: "Kiểm hàng cảng (AI OCR)", access: { KIEM_CANG: "Thao tác", THU_KHO_1: "Xem", THU_KHO_2: "", TRUONG_KHO: "Xem", QC: "", ADMIN: "Xem" } },
  { module: "Xác nhận nhập kho lớp 2", access: { KIEM_CANG: "", THU_KHO_1: "Thao tác", THU_KHO_2: "Xem", TRUONG_KHO: "Duyệt", QC: "", ADMIN: "Xem" } },
  { module: "Bóc tách & in tem QR", access: { KIEM_CANG: "", THU_KHO_1: "Thao tác", THU_KHO_2: "", TRUONG_KHO: "Xem", QC: "", ADMIN: "Xem" } },
  { module: "Kiểm chéo quét QR", access: { KIEM_CANG: "", THU_KHO_1: "Thao tác", THU_KHO_2: "Thao tác", TRUONG_KHO: "Xem", QC: "", ADMIN: "Xem" } },
  { module: "Duyệt phiên & Biệt trữ", access: { KIEM_CANG: "", THU_KHO_1: "", THU_KHO_2: "", TRUONG_KHO: "Duyệt", QC: "Xem", ADMIN: "Xem" } },
  { module: "Kết luận kiểm nghiệm QC", access: { KIEM_CANG: "", THU_KHO_1: "", THU_KHO_2: "", TRUONG_KHO: "Xem", QC: "Duyệt", ADMIN: "Xem" } },
  { module: "Xuất kho FEFO & ngoại lệ", access: { KIEM_CANG: "", THU_KHO_1: "Thao tác", THU_KHO_2: "Thao tác", TRUONG_KHO: "Duyệt", QC: "", ADMIN: "Xem" } },
  { module: "Lệnh sản xuất & BOM", access: { KIEM_CANG: "", THU_KHO_1: "Xem", THU_KHO_2: "Xem", TRUONG_KHO: "Thao tác", QC: "Xem", ADMIN: "Xem" } },
  { module: "Cân bóc tách lẻ", access: { KIEM_CANG: "", THU_KHO_1: "Thao tác", THU_KHO_2: "Thao tác", TRUONG_KHO: "Xem", QC: "", ADMIN: "" } },
  { module: "Dashboard & Truy xuất", access: { KIEM_CANG: "", THU_KHO_1: "Xem", THU_KHO_2: "Xem", TRUONG_KHO: "Xem", QC: "Xem", ADMIN: "Xem" } },
  { module: "Người dùng, API, Nhật ký", access: { KIEM_CANG: "", THU_KHO_1: "", THU_KHO_2: "", TRUONG_KHO: "Xem", QC: "", ADMIN: "Thao tác" } },
];

/* ------------------------------------------------------------------ */
/* Nguyên liệu, lô kho, bao                                             */
/* ------------------------------------------------------------------ */
export type Material = { code: string; name: string; unitBag: Grams };

export const MATERIALS: Material[] = [
  { code: "PARA", name: "Paracetamol", unitBag: 25_000 },
  { code: "TBS", name: "Tinh bột sắn", unitBag: 25_000 },
  { code: "LAC", name: "Lactose monohydrat", unitBag: 25_000 },
  { code: "MGS", name: "Magnesi stearat", unitBag: 20_000 },
  { code: "PVP", name: "Povidon K30", unitBag: 20_000 },
  { code: "AVI", name: "Cellulose vi tinh thể PH101", unitBag: 20_000 },
];

export const materialName = (code: string) => MATERIALS.find((m) => m.code === code)?.name ?? code;

export type LotStatus =
  | "CHO_DUYET" // chờ Trưởng kho duyệt phiên
  | "BIET_TRU" // Biệt trữ QC — Tem Vàng, khóa xuất cứng
  | "DAT" // QC Đạt — Tem Xanh
  | "KHONG_DAT" // QC Không đạt — Tem Đỏ, khóa vĩnh viễn
  | "HET_HAN"; // cron 00:00 gắn cờ EXPIRED

export type Lot = {
  code: string;
  material: string;
  supplierLot: string;
  supplier: string;
  portSession: string;
  bags: number;
  spec: Grams;
  remaining: Grams;
  mfg: string;
  exp: string;
  receivedAt: string;
  status: LotStatus;
  qcSince?: string;
};

export const LOTS: Lot[] = [
  { code: "L2611-PARA-01", material: "PARA", supplierLot: "AP-240915", supplier: "Anqiu Lu'an Pharma", portSession: "KC-2611-004", bags: 40, spec: 25_000, remaining: 431_000, mfg: "2026-09-15", exp: "2027-02-14", receivedAt: "2026-11-08", status: "DAT" },
  { code: "L2612-PARA-02", material: "PARA", supplierLot: "AP-241102", supplier: "Anqiu Lu'an Pharma", portSession: "KC-2612-001", bags: 40, spec: 25_000, remaining: 1_000_000, mfg: "2026-11-02", exp: "2029-11-01", receivedAt: "2026-12-02", status: "BIET_TRU", qcSince: "2026-12-02" },
  { code: "L2610-TBS-01", material: "TBS", supplierLot: "TBS-1010", supplier: "Tinh bột Tây Ninh", portSession: "KC-2610-007", bags: 30, spec: 25_000, remaining: 162_500, mfg: "2026-06-10", exp: "2026-12-28", receivedAt: "2026-10-12", status: "DAT" },
  { code: "L2611-TBS-02", material: "TBS", supplierLot: "TBS-1105", supplier: "Tinh bột Tây Ninh", portSession: "KC-2611-006", bags: 30, spec: 25_000, remaining: 750_000, mfg: "2026-11-05", exp: "2027-11-04", receivedAt: "2026-11-20", status: "DAT" },
  { code: "L2609-LAC-01", material: "LAC", supplierLot: "DFE-77812", supplier: "DFE Pharma", portSession: "KC-2609-002", bags: 24, spec: 25_000, remaining: 87_400, mfg: "2025-09-01", exp: "2027-01-20", receivedAt: "2026-09-18", status: "DAT" },
  { code: "L2612-LAC-02", material: "LAC", supplierLot: "DFE-80144", supplier: "DFE Pharma", portSession: "KC-2612-002", bags: 24, spec: 25_000, remaining: 600_000, mfg: "2026-10-20", exp: "2028-10-19", receivedAt: "2026-12-09", status: "CHO_DUYET" },
  { code: "L2608-MGS-01", material: "MGS", supplierLot: "PG-MS-0812", supplier: "Peter Greven", portSession: "KC-2608-005", bags: 10, spec: 20_000, remaining: 33_600, mfg: "2024-08-12", exp: "2026-12-05", receivedAt: "2026-08-25", status: "HET_HAN" },
  { code: "L2611-MGS-02", material: "MGS", supplierLot: "PG-MS-1101", supplier: "Peter Greven", portSession: "KC-2611-003", bags: 10, spec: 20_000, remaining: 200_000, mfg: "2026-11-01", exp: "2028-10-31", receivedAt: "2026-11-25", status: "BIET_TRU", qcSince: "2026-11-26" },
  { code: "L2611-PVP-01", material: "PVP", supplierLot: "BASF-K30-55", supplier: "BASF", portSession: "KC-2611-005", bags: 12, spec: 20_000, remaining: 240_000, mfg: "2026-07-01", exp: "2028-06-30", receivedAt: "2026-11-15", status: "KHONG_DAT" },
  { code: "L2610-AVI-01", material: "AVI", supplierLot: "MB-101-339", supplier: "Mingtai", portSession: "KC-2610-004", bags: 16, spec: 20_000, remaining: 214_000, mfg: "2026-05-02", exp: "2027-03-01", receivedAt: "2026-10-05", status: "DAT" },
];

export const LOT_STATUS: Record<LotStatus, { label: string; tem?: "Vàng" | "Xanh" | "Đỏ" }> = {
  CHO_DUYET: { label: "Chờ duyệt phiên" },
  BIET_TRU: { label: "Biệt trữ QC", tem: "Vàng" },
  DAT: { label: "QC Đạt", tem: "Xanh" },
  KHONG_DAT: { label: "QC Không đạt", tem: "Đỏ" },
  HET_HAN: { label: "Hết hạn", tem: "Đỏ" },
};

/* ------------------------------------------------------------------ */
/* Cảnh báo 3 mức (WBS 5.1 + cron 3.6)                                   */
/* ------------------------------------------------------------------ */
export type AlertLevel = "DO" | "CAM" | "VANG" | null;

export const ALERT_LEVEL: Record<Exclude<AlertLevel, null>, { label: string; rule: string }> = {
  DO: { label: "Đỏ", rule: "Hết hạn hoặc QC Không đạt, khóa xuất" },
  CAM: { label: "Cam", rule: "HSD còn dưới 30 ngày" },
  VANG: { label: "Vàng", rule: "HSD còn dưới 90 ngày hoặc chờ QC quá 7 ngày" },
};

export function lotAlert(lot: Lot): { level: AlertLevel; reason: string } {
  const left = daysUntil(lot.exp);
  if (lot.status === "HET_HAN" || left <= 0) return { level: "DO", reason: "Đã hết hạn sử dụng" };
  if (lot.status === "KHONG_DAT") return { level: "DO", reason: "QC kết luận Không đạt" };
  if (left < 30) return { level: "CAM", reason: `HSD còn ${left} ngày` };
  if (left < 90) return { level: "VANG", reason: `HSD còn ${left} ngày` };
  if (lot.status === "BIET_TRU" && lot.qcSince) {
    const waited = daysBetween(lot.qcSince, DEMO_TODAY);
    if (waited > 7) return { level: "VANG", reason: `Chờ kết quả QC ${waited} ngày` };
  }
  return { level: null, reason: "" };
}

/* ------------------------------------------------------------------ */
/* Bao lẻ & mã QR nội bộ (WBS 3.1)                                       */
/* ------------------------------------------------------------------ */
export type BagStatus = "NGUYEN" | "DUNG_DO" | "CONSUMED" | "HONG" | "CHO_QC" | "KHOA";

export const BAG_STATUS: Record<BagStatus, string> = {
  NGUYEN: "Nguyên bao",
  DUNG_DO: "Dùng dở",
  CONSUMED: "Đã dùng hết",
  HONG: "Bao hỏng",
  CHO_QC: "Chờ QC",
  KHOA: "Khóa xuất",
};

export type Bag = { qr: string; lot: string; seq: number; total: number; remaining: Grams; status: BagStatus };

/** Băm ngắn tất định (demo) — backend thật dùng HMAC/SHA. */
export function shortHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36).toUpperCase().padStart(6, "0").slice(-6);
}

const pad2 = (n: number) => String(n).padStart(2, "0");

/** [LOT]-[SEQ]/[TOTAL]-[SHORT_HASH] */
export function bagQr(lot: string, seq: number, total: number): string {
  return `${lot}-${pad2(seq)}/${pad2(total)}-${shortHash(`${lot}|${seq}|${total}`)}`;
}

/** Bao bị gắn cờ hỏng/rách (dữ liệu mẫu). Ai gắn cờ, ở bước nào: chờ làm rõ — docs/06 mục G.6. */
export const DAMAGED_BAGS: ReadonlySet<string> = new Set([bagQr("L2611-PARA-01", 24, 40)]);

export function bagsOf(lot: Lot): Bag[] {
  const fullBags = Math.floor(lot.remaining / lot.spec);
  const partial = lot.remaining % lot.spec;
  const used = lot.bags - fullBags - (partial > 0 ? 1 : 0);
  return Array.from({ length: lot.bags }, (_, i) => {
    const seq = i + 1;
    let remaining: Grams = lot.spec;
    let status: BagStatus = "NGUYEN";
    if (seq <= used) {
      remaining = 0;
      status = "CONSUMED";
    } else if (seq === used + 1 && partial > 0) {
      remaining = partial;
      status = "DUNG_DO";
    }
    if (lot.status === "BIET_TRU" || lot.status === "CHO_DUYET") status = "CHO_QC";
    if (lot.status === "KHONG_DAT" || lot.status === "HET_HAN") status = "KHOA";
    const qr = bagQr(lot.code, seq, lot.bags);
    if (status !== "CONSUMED" && DAMAGED_BAGS.has(qr)) status = "HONG";
    return { qr, lot: lot.code, seq, total: lot.bags, remaining, status };
  });
}

/* ------------------------------------------------------------------ */
/* Kiểm hàng cảng & nhập kho 2 lớp (WBS 2.x)                             */
/* ------------------------------------------------------------------ */
export type PortStatus = "NHAP" | "CHOT_LOP_1" | "XAC_NHAN_LOP_2" | "SAI_LECH";

export const PORT_STATUS: Record<PortStatus, string> = {
  NHAP: "Đang kiểm",
  CHOT_LOP_1: "Chốt lớp 1, chờ kho",
  XAC_NHAN_LOP_2: "Đã nhập kho (lớp 2)",
  SAI_LECH: "Biên bản sai lệch",
};

export type PortSession = {
  id: string;
  billOfLading: string;
  supplier: string;
  material: string;
  supplierLot: string;
  declaredBags: number;
  spec: Grams;
  mfg: string;
  exp: string;
  photos: number;
  inspector: string;
  lockedAt?: string;
  status: PortStatus;
  countedBags?: number;
};

export const PORT_SESSIONS: PortSession[] = [
  { id: "KC-2612-004", billOfLading: "HPH-COSU6331820", supplier: "Anqiu Lu'an Pharma", material: "PARA", supplierLot: "AP-241120", declaredBags: 40, spec: 25_000, mfg: "2026-11-20", exp: "2029-11-19", photos: 9, inspector: "Nguyễn Văn Hải", lockedAt: "2026-12-11T07:55", status: "CHOT_LOP_1" },
  { id: "KC-2612-003", billOfLading: "HPH-ONEY0917311", supplier: "DFE Pharma", material: "LAC", supplierLot: "DFE-80377", declaredBags: 24, spec: 25_000, mfg: "2026-11-01", exp: "2028-10-31", photos: 7, inspector: "Nguyễn Văn Hải", lockedAt: "2026-12-10T15:20", status: "CHOT_LOP_1" },
  { id: "KC-2612-002", billOfLading: "HPH-MAEU2281734", supplier: "DFE Pharma", material: "LAC", supplierLot: "DFE-80144", declaredBags: 24, spec: 25_000, mfg: "2026-10-20", exp: "2028-10-19", photos: 8, inspector: "Nguyễn Văn Hải", lockedAt: "2026-12-08T10:02", status: "XAC_NHAN_LOP_2", countedBags: 24 },
  { id: "KC-2612-001", billOfLading: "HPH-COSU6290115", supplier: "Anqiu Lu'an Pharma", material: "PARA", supplierLot: "AP-241102", declaredBags: 40, spec: 25_000, mfg: "2026-11-02", exp: "2029-11-01", photos: 10, inspector: "Nguyễn Văn Hải", lockedAt: "2026-12-01T09:14", status: "XAC_NHAN_LOP_2", countedBags: 40 },
  { id: "KC-2611-007", billOfLading: "HPH-HLCU7710932", supplier: "BASF", material: "PVP", supplierLot: "BASF-K30-61", declaredBags: 12, spec: 20_000, mfg: "2026-09-12", exp: "2028-09-11", photos: 6, inspector: "Nguyễn Văn Hải", lockedAt: "2026-11-28T14:40", status: "SAI_LECH", countedBags: 11 },
];

/** Kết quả AI Vision mẫu cho màn đối soát (WBS 2.2–2.3). */
export type OcrField = { key: string; label: string; value: string; confidence: number; kind?: "date" | "number" };

export const OCR_RESULT: OcrField[] = [
  { key: "supplierLot", label: "Mã lô NCC", value: "AP-241128", confidence: 0.97 },
  { key: "material", label: "Tên nguyên liệu", value: "Paracetamol (Acetaminophen) BP", confidence: 0.93 },
  { key: "bags", label: "Số bao", value: "40", confidence: 0.81, kind: "number" },
  { key: "spec", label: "Quy cách đóng gói", value: "25 kg/bao", confidence: 0.88 },
  { key: "mfg", label: "NSX", value: "2026-11-28", confidence: 0.62, kind: "date" },
  { key: "exp", label: "HSD", value: "2029-11-27", confidence: 0.9, kind: "date" },
];

export const CONFIDENCE_THRESHOLD = 0.85;

/* ------------------------------------------------------------------ */
/* Xuất kho FEFO & ngoại lệ (WBS 3.5)                                    */
/* ------------------------------------------------------------------ */
export type OverrideRequest = {
  id: string;
  requester: string;
  material: string;
  suggestedBag: string;
  scannedBag: string;
  reason: string;
  at: string;
  status: "CHO_DUYET" | "DA_DUYET" | "TU_CHOI";
};

export const OVERRIDES: OverrideRequest[] = [
  { id: "NL-0091", requester: "Trần Thị Mai", material: "PARA", suggestedBag: bagQr("L2611-PARA-01", 23, 40), scannedBag: bagQr("L2611-PARA-01", 25, 40), reason: "Bao 23 nằm dưới cùng pallet, xe nâng đang bảo trì, xin lấy bao 25 cùng lô.", at: "2026-12-11T08:37", status: "CHO_DUYET" },
  { id: "NL-0090", requester: "Lê Minh Tuấn", material: "TBS", suggestedBag: bagQr("L2610-TBS-01", 24, 30), scannedBag: bagQr("L2611-TBS-02", 1, 30), reason: "Bao 24 lô cũ bị ẩm góc, đã lập biên bản hỏng; xin dùng lô mới.", at: "2026-12-10T14:02", status: "DA_DUYET" },
];

/* ------------------------------------------------------------------ */
/* Sản xuất: Lệnh → 20 lô pha chế → 4 nguyên liệu/lô (WBS 4.1)           */
/* ------------------------------------------------------------------ */
export type BomLine = { material: string; standard: Grams; tolerance: Grams };

export type BatchStatus = "CHO_CAN" | "DANG_CAN" | "DA_CAN" | "KHAU_PHU" | "DONG_GOI" | "HOAN_TAT";

export const BATCH_STATUS: Record<BatchStatus, string> = {
  CHO_CAN: "Chờ cân",
  DANG_CAN: "Đang cân",
  DA_CAN: "Đã cân đủ 4 NL",
  KHAU_PHU: "Khâu phụ",
  DONG_GOI: "Đang đóng gói",
  HOAN_TAT: "Hoàn tất",
};

export type Batch = { no: number; status: BatchStatus; weighed: number; fgLot?: string };

export type ProductionOrder = {
  code: string;
  product: string;
  plannedAt: string;
  bom: BomLine[];
  batches: Batch[];
};

/** BR-PRD-01: mỗi lệnh sản xuất có đúng 20 lô pha chế, mỗi lô 4 nguyên liệu. */
export const BATCHES_PER_ORDER = 20;

export function emptyBatches(): Batch[] {
  return Array.from({ length: BATCHES_PER_ORDER }, (_, i) => ({ no: i + 1, status: "CHO_CAN" as BatchStatus, weighed: 0 }));
}

const statusesLsx1: BatchStatus[] = ["HOAN_TAT", "HOAN_TAT", "HOAN_TAT", "HOAN_TAT", "HOAN_TAT", "HOAN_TAT", "DONG_GOI", "DONG_GOI", "KHAU_PHU", "KHAU_PHU", "DA_CAN", "DANG_CAN"];

export const PRODUCTION_ORDERS: ProductionOrder[] = [
  {
    code: "LSX-2612-01",
    product: "Viên nén Paracetamol 500 mg",
    plannedAt: "2026-12-08",
    bom: [
      { material: "PARA", standard: 19_000, tolerance: 50 },
      { material: "TBS", standard: 3_200, tolerance: 30 },
      { material: "LAC", standard: 2_500, tolerance: 25 },
      { material: "MGS", standard: 900, tolerance: 10 },
    ],
    batches: Array.from({ length: BATCHES_PER_ORDER }, (_, i) => {
      const status = statusesLsx1[i] ?? "CHO_CAN";
      const weighed = status === "DANG_CAN" ? 2 : status === "CHO_CAN" ? 0 : 4;
      const fgLot = status === "HOAN_TAT" ? `TP-PARA500-2612${pad2(i + 1)}` : undefined;
      return { no: i + 1, status, weighed, fgLot };
    }),
  },
  {
    code: "LSX-2612-02",
    product: "Viên nang Paracetamol 325 mg",
    plannedAt: "2026-12-12",
    bom: [
      { material: "PARA", standard: 13_000, tolerance: 40 },
      { material: "AVI", standard: 4_800, tolerance: 40 },
      { material: "PVP", standard: 650, tolerance: 8 },
      { material: "MGS", standard: 350, tolerance: 5 },
    ],
    batches: emptyBatches(),
  },
];

/** Công thức BOM theo sản phẩm (BR-PRD-02), dùng khi tạo lệnh mới. */
export const PRODUCT_BOMS: { product: string; bom: BomLine[] }[] = PRODUCTION_ORDERS.map((o) => ({ product: o.product, bom: o.bom }));

/* ------------------------------------------------------------------ */
/* Truy xuất 2 chiều (WBS 5.1)                                           */
/* ------------------------------------------------------------------ */
export type TraceIssue = { material: string; lot: string; bags: { qr: string; taken: Grams }[]; portSession: string; billOfLading: string; supplierLot: string };

export const TRACE_SAMPLE: { fgLot: string; product: string; order: string; batch: number; packedAt: string; issues: TraceIssue[] } = {
  fgLot: "TP-PARA500-261203",
  product: "Viên nén Paracetamol 500 mg",
  order: "LSX-2612-01",
  batch: 3,
  packedAt: "2026-12-09T16:20",
  issues: [
    { material: "PARA", lot: "L2611-PARA-01", bags: [{ qr: bagQr("L2611-PARA-01", 21, 40), taken: 6_000 }, { qr: bagQr("L2611-PARA-01", 22, 40), taken: 13_000 }], portSession: "KC-2611-004", billOfLading: "HPH-COSU6102284", supplierLot: "AP-240915" },
    { material: "TBS", lot: "L2610-TBS-01", bags: [{ qr: bagQr("L2610-TBS-01", 23, 30), taken: 3_200 }], portSession: "KC-2610-007", billOfLading: "VN-TN-0710", supplierLot: "TBS-1010" },
    { material: "LAC", lot: "L2609-LAC-01", bags: [{ qr: bagQr("L2609-LAC-01", 21, 24), taken: 2_500 }], portSession: "KC-2609-002", billOfLading: "HPH-MAEU1980042", supplierLot: "DFE-77812" },
    { material: "MGS", lot: "L2608-MGS-01", bags: [{ qr: bagQr("L2608-MGS-01", 9, 10), taken: 900 }], portSession: "KC-2608-005", billOfLading: "HPH-HLCU5520187", supplierLot: "PG-MS-0812" },
  ],
};

/* ------------------------------------------------------------------ */
/* Nhập–xuất theo tuần (biểu đồ Dashboard) — kg vật lý                   */
/* ------------------------------------------------------------------ */
export const WEEKLY_FLOW: { week: string; nhap: number; xuat: number }[] = [
  { week: "T43", nhap: 1450, xuat: 980 },
  { week: "T44", nhap: 820, xuat: 1120 },
  { week: "T45", nhap: 1900, xuat: 1260 },
  { week: "T46", nhap: 600, xuat: 1340 },
  { week: "T47", nhap: 2250, xuat: 1180 },
  { week: "T48", nhap: 1300, xuat: 1420 },
  { week: "T49", nhap: 1600, xuat: 1510 },
  { week: "T50", nhap: 1000, xuat: 640 },
];

/* ------------------------------------------------------------------ */
/* Nhật ký bất biến (WBS 1.3)                                            */
/* ------------------------------------------------------------------ */
export type AuditEntry = {
  id: number;
  at: string;
  user: string;
  role: RoleKey;
  action: "THEM" | "SUA" | "DOI_TRANG_THAI" | "OVERRIDE" | "DANG_NHAP";
  entity: string;
  ip: string;
  device: string;
  diff: { field: string; before: string; after: string }[];
};

export const AUDIT_ACTION: Record<AuditEntry["action"], string> = {
  THEM: "Thêm",
  SUA: "Sửa",
  DOI_TRANG_THAI: "Đổi trạng thái",
  OVERRIDE: "Xin ngoại lệ",
  DANG_NHAP: "Đăng nhập",
};

/** Tên hiển thị cho trường dữ liệu trong bản ghi nhật ký (người xem không cần biết tên cột). */
export const AUDIT_FIELD: Record<string, string> = {
  status: "Trạng thái",
  tem: "Tem",
  export_locked: "Khóa xuất",
  locked: "Đã khóa",
  mfg: "NSX",
  reason: "Lý do",
  remaining_g: "Khối lượng còn (gram)",
  scanned_bag: "Bao đã quét",
};

/** Đổi mã trạng thái trong nhật ký sang chữ, dùng lại nhãn sẵn có của lô, bao và phiên cảng. */
export function auditValue(v: string): string {
  if (v === "true") return "Có";
  if (v === "false") return "Không";
  if (v in LOT_STATUS) return LOT_STATUS[v as LotStatus].label;
  if (v in BAG_STATUS) return BAG_STATUS[v as BagStatus];
  if (v in PORT_STATUS) return PORT_STATUS[v as PortStatus];
  return v;
}

export const AUDIT_LOG: AuditEntry[] = [
  { id: 10482, at: "2026-12-11T08:43", user: "Phạm Quốc Bảo", role: "TRUONG_KHO", action: "DOI_TRANG_THAI", entity: "Lô L2612-LAC-02", ip: "10.0.1.24", device: "PC Văn phòng kho · Chrome", diff: [{ field: "status", before: "CHO_DUYET", after: "BIET_TRU" }, { field: "tem", before: "—", after: "Vàng" }] },
  { id: 10481, at: "2026-12-11T08:37", user: "Trần Thị Mai", role: "THU_KHO_1", action: "OVERRIDE", entity: "Yêu cầu NL-0091", ip: "10.0.2.51", device: "Tablet Kho A · Safari", diff: [{ field: "scanned_bag", before: "—", after: bagQr("L2611-PARA-01", 25, 40) }, { field: "reason", before: "—", after: "Bao 23 nằm dưới cùng pallet…" }] },
  { id: 10480, at: "2026-12-11T08:21", user: "Lê Minh Tuấn", role: "THU_KHO_2", action: "SUA", entity: `Bao ${bagQr("L2611-PARA-01", 21, 40)}`, ip: "10.0.2.52", device: "Tablet Kho B · Chrome", diff: [{ field: "remaining_g", before: "6000", after: "0" }, { field: "status", before: "DUNG_DO", after: "CONSUMED" }] },
  { id: 10479, at: "2026-12-11T07:55", user: "Nguyễn Văn Hải", role: "KIEM_CANG", action: "DOI_TRANG_THAI", entity: "Phiên KC-2612-004", ip: "10.8.0.17", device: "Tablet Cảng 01 · Chrome", diff: [{ field: "status", before: "NHAP", after: "CHOT_LOP_1" }, { field: "locked", before: "false", after: "true" }] },
  { id: 10478, at: "2026-12-11T07:31", user: "Nguyễn Văn Hải", role: "KIEM_CANG", action: "SUA", entity: "Phiên KC-2612-004", ip: "10.8.0.17", device: "Tablet Cảng 01 · Chrome", diff: [{ field: "mfg", before: "2026-11-28 (AI, 0.62)", after: "2026-11-20" }] },
  { id: 10477, at: "2026-12-11T07:02", user: "Đỗ Thu Hà", role: "QC", action: "DANG_NHAP", entity: "Phiên làm việc", ip: "10.0.1.40", device: "PC Phòng QC · Edge", diff: [] },
  { id: 10476, at: "2026-12-11T00:00", user: "Tác vụ tự động 00:00", role: "ADMIN", action: "DOI_TRANG_THAI", entity: "Lô L2608-MGS-01", ip: "—", device: "Tác vụ tự động", diff: [{ field: "status", before: "DAT", after: "HET_HAN" }, { field: "export_locked", before: "false", after: "true" }] },
  { id: 10475, at: "2026-12-10T16:48", user: "Đỗ Thu Hà", role: "QC", action: "DOI_TRANG_THAI", entity: "Lô L2611-PVP-01", ip: "10.0.1.40", device: "PC Phòng QC · Edge", diff: [{ field: "status", before: "BIET_TRU", after: "KHONG_DAT" }, { field: "tem", before: "Vàng", after: "Đỏ" }] },
];

/* ------------------------------------------------------------------ */
/* Cổng API Read-only (WBS 1.4)                                          */
/* ------------------------------------------------------------------ */
export const API_ENDPOINTS = [
  { method: "GET", path: "/api/v1/inventory", desc: "Tồn kho vật lý theo lô / nguyên liệu (gram)" },
  { method: "GET", path: "/api/v1/receipts", desc: "Phiếu nhập kho đã xác nhận lớp 2" },
  { method: "GET", path: "/api/v1/issues", desc: "Phiếu xuất kho cho sản xuất" },
  { method: "GET", path: "/api/v1/finished-lots", desc: "Lô thành phẩm & liên kết nguyên liệu" },
];

export const API_KEYS = [
  { name: "Kế toán ngoại vi", prefix: "hg_ro_7f3a", createdAt: "2026-11-30", lastUsed: "2026-12-11T06:00", scope: "Read-only", active: true },
  { name: "BI nội bộ", prefix: "hg_ro_c21d", createdAt: "2026-12-03", lastUsed: "2026-12-10T22:15", scope: "Read-only", active: true },
  { name: "Thử nghiệm (đã thu hồi)", prefix: "hg_ro_09be", createdAt: "2026-11-12", lastUsed: "2026-11-20T09:02", scope: "Read-only", active: false },
];

/* ------------------------------------------------------------------ */
/* Thông báo header                                                     */
/* ------------------------------------------------------------------ */
export const NOTIFICATIONS = [
  { title: "Yêu cầu ngoại lệ NL-0091", body: "Trần Thị Mai xin xuất bao khác gợi ý FEFO", at: "08:37", href: "/kho/xuat-kho", level: "VANG" as const },
  { title: "Phiên KC-2612-004 đã chốt lớp 1", body: "40 bao Paracetamol chờ kho kiểm đếm", at: "07:55", href: "/nhap-hang/xac-nhan", level: null },
  { title: "Cron 00:00: 1 lô hết hạn", body: "L2608-MGS-01 đã khóa xuất", at: "00:00", href: "/kho/canh-bao", level: "DO" as const },
];

/* ------------------------------------------------------------------ */
/* Dữ liệu mẫu riêng của từng màn (thay bằng API khi nối backend)       */
/* ------------------------------------------------------------------ */

/** WBS 3.1: lô vừa xác nhận lớp 2, chưa bóc tách bao. */
export const SPLIT_QUEUE: { code: string; material: string; bags: number; spec: Grams; exp: string; source: string }[] = [
  { code: "L2612-PARA-03", material: "PARA", bags: 40, spec: 25_000, exp: "2029-11-19", source: "KC-2612-004" },
  { code: "L2612-LAC-03", material: "LAC", bags: 24, spec: 25_000, exp: "2028-10-31", source: "KC-2612-003" },
];

/** WBS 3.4: lô chờ Trưởng kho phê duyệt, kèm kết quả đối soát từng bước. */
export type PendingApproval = { lot: string; material: string; bags: number; spec: Grams; exp: string; port: string; checks: { label: string; ok: boolean; detail: string }[] };

export const PENDING_APPROVAL: PendingApproval[] = [
  {
    lot: "L2612-LAC-02", material: "LAC", bags: 24, spec: 25_000, exp: "2028-10-19", port: "KC-2612-002",
    checks: [
      { label: "Lớp 1 — Kiểm cảng chốt", ok: true, detail: "08/12 10:02 · 8 ảnh" },
      { label: "Lớp 2 — Kho kiểm đếm", ok: true, detail: "24/24 bao khớp" },
      { label: "Thủ kho 1 dán tem", ok: true, detail: "3 pallet · 3 ảnh" },
      { label: "Thủ kho 2 quét QR", ok: true, detail: "24/24 mã hợp lệ" },
    ],
  },
  {
    lot: "L2612-PARA-03", material: "PARA", bags: 40, spec: 25_000, exp: "2029-11-19", port: "KC-2612-004",
    checks: [
      { label: "Lớp 1 — Kiểm cảng chốt", ok: true, detail: "11/12 07:55 · 9 ảnh" },
      { label: "Lớp 2 — Kho kiểm đếm", ok: true, detail: "40/40 bao khớp" },
      { label: "Thủ kho 1 dán tem", ok: true, detail: "4 pallet · 4 ảnh" },
      { label: "Thủ kho 2 quét QR", ok: false, detail: "Đang quét 31/40" },
    ],
  },
];

/** WBS 3.6: lịch sử chạy Cron 00:00 (BR-JOB-01..03). */
export const CRON_RUNS: { at: string; took: string; expired: number; near: number; qc: number; ok: boolean }[] = [
  { at: "11/12/2026 00:00", took: "1,8 giây", expired: 1, near: 3, qc: 2, ok: true },
  { at: "10/12/2026 00:00", took: "1,7 giây", expired: 0, near: 3, qc: 1, ok: true },
  { at: "09/12/2026 00:00", took: "2,1 giây", expired: 0, near: 2, qc: 1, ok: true },
];

/** WBS 5.1 — truy xuất xuôi: một bao nguyên liệu đã dùng cho những lô thành phẩm nào. */
export const TRACE_FORWARD_SAMPLE: { bagQr: string; uses: { fgLot: string; batch: number; taken: Grams; at: string }[] } = {
  bagQr: bagQr("L2611-PARA-01", 21, 40),
  uses: [
    { fgLot: "TP-PARA500-261203", batch: 3, taken: 6_000, at: "2026-12-09T09:12" },
    { fgLot: "TP-PARA500-261202", batch: 2, taken: 19_000, at: "2026-12-08T15:40" },
  ],
};
