/**
 * DỮ LIỆU DEMO BAN ĐẦU — chỉ dùng khi chế độ "Dữ liệu demo" (Backend chưa có API nghiệp vụ).
 * Số liệu được dựng nhất quán: số bao × quy cách = tồn, trạng thái bao khớp trạng thái lô,
 * mã QR sinh bằng thuật toán Backend (BR-QR-02) với secret demo; khối lượng đã cân của mọi lô pha chế
 * = tổng phần lấy từ các bao (truy xuất khớp). Bao CONSUMED không có lịch sử là bao dùng cho các lệnh
 * trước thời điểm dữ liệu demo.
 * Ví dụ cân gộp lấy đúng ví dụ WBS 4.3: bao dùng dở còn 6 kg + cân bù 13 kg từ bao kế tiếp.
 */
import { Role } from '@/types/auth';
import { BagStatus, LotStatus } from '@/types/inventory';
import {
  AuditAction,
  BatchStatus,
  ReceiptStatus,
  type ApiKeyRecord,
  type AuditEntry,
  type Bag,
  type BagUsage,
  type Batch,
  type BomItem,
  type IssueRecord,
  type Lot,
  type OverrideRequest,
  type ProductionOrder,
  type Receipt,
} from '@/types/wms';
import { formatBagQr } from '@/lib/qr';
import HASHES from './demo-bag-hashes.json';

export const DEMO_TODAY = '2026-12-10';

const KG = 1000;

interface BagSpec {
  status: BagStatus;
  remainingG?: number;
  isOpened?: boolean;
}

function makeBags(lot: Lot, location: string, spec: (seq: number) => BagSpec): Bag[] {
  const hashes = (HASHES as Record<string, string[]>)[lot.lotCode];
  return Array.from({ length: lot.bagCount }, (_, i) => {
    const seq = i + 1;
    const s = spec(seq);
    const remainingG = s.remainingG ?? (s.status === BagStatus.CONSUMED ? 0 : lot.bagWeightG);
    return {
      id: `${lot.lotCode}#${seq}`,
      lotCode: lot.lotCode,
      seq,
      total: lot.bagCount,
      qr: formatBagQr(lot.lotCode, seq, lot.bagCount, hashes[i]),
      status: s.status,
      initialG: lot.bagWeightG,
      remainingG,
      isOpened: s.isOpened ?? false,
      location,
      expDate: lot.expDate,
    };
  });
}

const BM = 'Công ty CP Hóa dược Bình Minh';
const TN = 'Công ty TNHH Tinh bột Tây Ninh Xanh';
const TP = 'Công ty TNHH XNK Dược liệu Tân Phú';
const MP = 'Công ty TNHH Nguyên liệu Dược Minh Phát';

function lot(p: Omit<Lot, 'split' | 'createdAt'> & Partial<Pick<Lot, 'split' | 'createdAt'>>): Lot {
  return { split: true, createdAt: '2026-11-01T08:00:00+07:00', ...p };
}

export const SEED_LOTS: Lot[] = [
  lot({ lotCode: 'LOT2026-0123', materialName: 'Paracetamol (Acetaminophen) BP', supplier: BM, packagingSpec: '25 kg/bao', bagCount: 20, bagWeightG: 25 * KG, mfgDate: '2026-09-15', expDate: '2029-09-14', status: LotStatus.QUARANTINE, receiptCode: 'PKC-2026-1188', quarantineSince: '2026-12-01', labelsPrintedAt: '2026-11-29T10:12:00+07:00' }),
  lot({ lotCode: 'LOT2026-0118', materialName: 'Tinh bột sắn', supplier: TN, packagingSpec: '25 kg/bao', bagCount: 40, bagWeightG: 25 * KG, mfgDate: '2025-02-21', expDate: '2027-02-20', status: LotStatus.AVAILABLE, receiptCode: 'PKC-2026-1104' }),
  lot({ lotCode: 'LOT2026-0097', materialName: 'Magnesi stearat', supplier: TP, packagingSpec: '20 kg/bao', bagCount: 8, bagWeightG: 20 * KG, mfgDate: '2026-05-04', expDate: '2028-05-03', status: LotStatus.AVAILABLE, receiptCode: 'PKC-2026-1079' }),
  lot({ lotCode: 'LOT2026-0094', materialName: 'Paracetamol (Acetaminophen) BP', supplier: BM, packagingSpec: '25 kg/bao', bagCount: 6, bagWeightG: 25 * KG, mfgDate: '2026-04-10', expDate: '2029-04-09', status: LotStatus.AVAILABLE, receiptCode: 'PKC-2026-1071' }),
  lot({ lotCode: 'LOT2026-0088', materialName: 'Natri croscarmellose', supplier: MP, packagingSpec: '10 kg/bao', bagCount: 10, bagWeightG: 10 * KG, mfgDate: '2026-03-18', expDate: '2028-03-17', status: LotStatus.AVAILABLE, receiptCode: 'PKC-2026-1063' }),
  lot({ lotCode: 'LOT2026-0061', materialName: 'Lactose monohydrat', supplier: BM, packagingSpec: '25 kg/bao', bagCount: 12, bagWeightG: 25 * KG, mfgDate: '2024-12-06', expDate: '2026-12-05', status: LotStatus.AVAILABLE, receiptCode: 'PKC-2026-1012' }),
  lot({ lotCode: 'LOT2026-0130', materialName: 'Povidon K30', supplier: MP, packagingSpec: '25 kg/bao', bagCount: 10, bagWeightG: 25 * KG, mfgDate: '2026-10-02', expDate: '2028-10-01', status: LotStatus.PENDING_APPROVAL, receiptCode: 'PKC-2026-1196', labelsPrintedAt: '2026-12-08T14:20:00+07:00' }),
  lot({ lotCode: 'LOT2026-0109', materialName: 'Cellulose vi tinh thể PH101', supplier: MP, packagingSpec: '20 kg/bao', bagCount: 15, bagWeightG: 20 * KG, mfgDate: '2026-08-11', expDate: '2029-08-10', status: LotStatus.REJECTED, receiptCode: 'PKC-2026-1150', qcDecidedAt: '2026-11-20T15:40:00+07:00', qcDecidedBy: 'Võ Thị Thu Hằng', qcNote: 'Định lượng 96,1% — ngoài giới hạn 98,0–102,0%' }),
  lot({ lotCode: 'LOT2026-0125', materialName: 'Paracetamol (Acetaminophen) BP', supplier: BM, packagingSpec: '25 kg/bao', bagCount: 20, bagWeightG: 25 * KG, mfgDate: '2026-09-20', expDate: '2029-09-19', status: LotStatus.AVAILABLE, receiptCode: 'PKC-2026-1190' }),
  lot({ lotCode: 'LOT2026-0128', materialName: 'Talc tinh khiết', supplier: TP, packagingSpec: '25 kg/bao', bagCount: 12, bagWeightG: 25 * KG, mfgDate: '2026-07-01', expDate: '2029-06-30', status: LotStatus.CREATED, receiptCode: 'PKC-2026-1199', labelsPrintedAt: '2026-12-09T09:05:00+07:00' }),
  lot({ lotCode: 'LOT2026-0131', materialName: 'Lactose monohydrat', supplier: BM, packagingSpec: '25 kg/bao', bagCount: 16, bagWeightG: 25 * KG, mfgDate: '2026-10-12', expDate: '2028-10-11', status: LotStatus.CREATED, receiptCode: 'PKC-2026-1202', split: false, createdAt: '2026-12-09T16:30:00+07:00' }),
];

const L = Object.fromEntries(SEED_LOTS.map((l) => [l.lotCode, l])) as Record<string, Lot>;

export const SEED_BAGS: Bag[] = [
  ...makeBags(L['LOT2026-0123'], 'Khu biệt trữ B · Kệ B1-02', () => ({ status: BagStatus.QUARANTINE })),
  // 40 bao: 01–15 đã dùng hết; 12–16 dùng cho lô 1–6 của LSX-2026-012, 16 còn 6 kg (ví dụ WBS 4.3); 17–40 nguyên
  ...makeBags(L['LOT2026-0118'], 'Kho NL A · Kệ A2-04', (s) =>
    s <= 15 ? { status: BagStatus.CONSUMED } : s === 16 ? { status: BagStatus.IN_USE, remainingG: 6 * KG, isOpened: true } : { status: BagStatus.AVAILABLE },
  ),
  ...makeBags(L['LOT2026-0097'], 'Kho NL A · Kệ A1-07', (s) =>
    s <= 3 ? { status: BagStatus.CONSUMED } : s === 4 ? { status: BagStatus.IN_USE, remainingG: 20 * KG - 6 * 900, isOpened: true } : { status: BagStatus.AVAILABLE },
  ),
  ...makeBags(L['LOT2026-0094'], 'Kho NL A · Kệ A1-01', () => ({ status: BagStatus.CONSUMED })),
  ...makeBags(L['LOT2026-0088'], 'Kho NL A · Kệ A1-09', (s) =>
    s <= 3 ? { status: BagStatus.CONSUMED } : s === 4 ? { status: BagStatus.IN_USE, remainingG: 10 * KG - 6 * 1_200, isOpened: true } : { status: BagStatus.AVAILABLE },
  ),
  ...makeBags(L['LOT2026-0061'], 'Kho NL A · Kệ A3-01', (s) => (s <= 10 ? { status: BagStatus.CONSUMED } : { status: BagStatus.EXPIRED })),
  ...makeBags(L['LOT2026-0130'], 'Khu chờ duyệt C · Kệ C1-01', () => ({ status: BagStatus.CROSS_CHECKED })),
  ...makeBags(L['LOT2026-0109'], 'Khu hàng không đạt D · Kệ D1-01', () => ({ status: BagStatus.REJECTED })),
  // Bao 01 dùng hết cho lô 7 của LSX-2026-012
  ...makeBags(L['LOT2026-0125'], 'Kho NL A · Kệ A1-02', (s) => (s === 1 ? { status: BagStatus.CONSUMED } : { status: BagStatus.AVAILABLE })),
  ...makeBags(L['LOT2026-0128'], 'Khu chờ duyệt C · Kệ C1-03', () => ({ status: BagStatus.LABELED })),
];

const ocr = (lotCode: string, name: string, bags: string, spec: string, mfg: string, exp: string) => ({
  lotCode: { value: lotCode, confidence: 0.97 },
  materialName: { value: name, confidence: 0.95 },
  bagCount: { value: bags, confidence: 0.93 },
  packagingSpec: { value: spec, confidence: 0.91 },
  mfgDate: { value: mfg, confidence: 0.94 },
  expDate: { value: exp, confidence: 0.92 },
});

const confirmedOf = (o: ReturnType<typeof ocr>) =>
  Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.value])) as Receipt['confirmed'];

function doneReceipt(code: string, l: Lot, container: string, at: string): Receipt {
  const o = ocr(l.lotCode.replace('LOT2026-', 'NCC-'), l.materialName, String(l.bagCount), l.packagingSpec, l.mfgDate, l.expDate);
  return {
    code, container, port: 'Cảng Cát Lái', supplier: l.supplier, createdBy: 'Trần Văn Hải', createdAt: at,
    status: ReceiptStatus.WAREHOUSE_CONFIRMED,
    images: [
      { id: `${code}-1`, kind: 'VAN_DON', fileName: 'van-don.jpg', sizeBytes: 412_000, width: 1920, height: 1440 },
      { id: `${code}-2`, kind: 'PACKING_LIST', fileName: 'packing-list.jpg', sizeBytes: 388_000, width: 1920, height: 1440 },
      { id: `${code}-3`, kind: 'TEM_BAO_BI', fileName: 'tem-bao-bi.jpg', sizeBytes: 296_000, width: 1440, height: 1920 },
      { id: `${code}-4`, kind: 'HIEN_TRANG', fileName: 'hien-trang.jpg', sizeBytes: 451_000, width: 1920, height: 1440 },
    ],
    ocr: o, confirmed: confirmedOf(o), bagWeightG: l.bagWeightG,
    portConfirmedAt: at, portConfirmedBy: 'Trần Văn Hải',
    warehouseConfirmedAt: at, warehouseConfirmedBy: 'Nguyễn Thị Lan',
    actualBagCount: l.bagCount, lotCode: l.lotCode,
  };
}

export const SEED_RECEIPTS: Receipt[] = [
  {
    code: 'PKC-2026-1207', container: 'TGHU 845120-3', port: 'Cảng Cát Lái', supplier: BM,
    createdBy: 'Trần Văn Hải', createdAt: '2026-12-10T07:45:00+07:00', status: ReceiptStatus.DRAFT,
    images: [], ocr: null, confirmed: null, bagWeightG: 25 * KG,
  },
  {
    code: 'PKC-2026-1205', container: 'MSKU 772031-8', port: 'Cảng Cát Lái', supplier: TP,
    createdBy: 'Trần Văn Hải', createdAt: '2026-12-09T13:10:00+07:00', status: ReceiptStatus.PORT_CONFIRMED,
    images: [
      { id: 'r1205-1', kind: 'VAN_DON', fileName: 'van-don.jpg', sizeBytes: 402_000, width: 1920, height: 1440 },
      { id: 'r1205-2', kind: 'PACKING_LIST', fileName: 'packing-list.jpg', sizeBytes: 377_000, width: 1920, height: 1440 },
      { id: 'r1205-3', kind: 'TEM_BAO_BI', fileName: 'tem-bao-bi.jpg', sizeBytes: 301_000, width: 1440, height: 1920 },
    ],
    ocr: ocr('MS-2611-044', 'Magnesi stearat', '8', '20 kg/bao', '2026-11-02', '2028-11-01'),
    confirmed: { lotCode: 'MS-2611-044', materialName: 'Magnesi stearat', bagCount: '8', packagingSpec: '20 kg/bao', mfgDate: '2026-11-02', expDate: '2028-11-01' },
    bagWeightG: 20 * KG, portConfirmedAt: '2026-12-09T13:42:00+07:00', portConfirmedBy: 'Trần Văn Hải',
  },
  { ...doneReceipt('PKC-2026-1202', L['LOT2026-0131'], 'OOLU 610233-5', '2026-12-09T16:30:00+07:00') },
  doneReceipt('PKC-2026-1199', L['LOT2026-0128'], 'CMAU 501877-2', '2026-12-08T10:00:00+07:00'),
  doneReceipt('PKC-2026-1196', L['LOT2026-0130'], 'HLXU 330918-6', '2026-12-07T09:20:00+07:00'),
  doneReceipt('PKC-2026-1190', L['LOT2026-0125'], 'TGHU 802215-1', '2026-11-27T08:40:00+07:00'),
  doneReceipt('PKC-2026-1188', L['LOT2026-0123'], 'TGHU 802209-4', '2026-11-26T08:10:00+07:00'),
  doneReceipt('PKC-2026-1150', L['LOT2026-0109'], 'MSKU 640017-0', '2026-11-12T09:00:00+07:00'),
  doneReceipt('PKC-2026-1104', L['LOT2026-0118'], 'OOLU 588120-7', '2026-10-15T08:30:00+07:00'),
  doneReceipt('PKC-2026-1079', L['LOT2026-0097'], 'CMAU 470552-9', '2026-09-30T14:00:00+07:00'),
  doneReceipt('PKC-2026-1071', L['LOT2026-0094'], 'HLXU 301145-3', '2026-09-22T10:15:00+07:00'),
  doneReceipt('PKC-2026-1063', L['LOT2026-0088'], 'TGHU 760031-8', '2026-09-15T15:30:00+07:00'),
  doneReceipt('PKC-2026-1012', L['LOT2026-0061'], 'MSKU 512770-2', '2026-08-20T09:45:00+07:00'),
];

/** BOM lệnh Paracetamol 500 mg — 4 NL/lô (BR-PRD-01); dung sai tuyệt đối theo gram (đề xuất, chờ BA — §G.4) */
export const BOM_PARACETAMOL: BomItem[] = [
  { materialName: 'Paracetamol (Acetaminophen) BP', standardG: 25_000, minG: 24_875, maxG: 25_125 },
  { materialName: 'Tinh bột sắn', standardG: 19_000, minG: 18_500, maxG: 19_500 },
  { materialName: 'Magnesi stearat', standardG: 900, minG: 891, maxG: 909 },
  { materialName: 'Natri croscarmellose', standardG: 1_200, minG: 1_188, maxG: 1_212 },
];

const bagQr = (lotCode: string, seq: number) => SEED_BAGS.find((b) => b.lotCode === lotCode && b.seq === seq)!.qr;
const usage = (lotCode: string, seq: number, takeG: number): BagUsage => ({ bagQr: bagQr(lotCode, seq), lotCode, takeG });

/**
 * Tinh bột sắn 19 kg/lô lấy tuần tự từ bao 12–16 của LOT2026-0118 (cân gộp khi bao không đủ — BR-SPL-01).
 * Bao 12 còn 20 kg khi bắt đầu lệnh (5 kg dùng cho lệnh trước); bao 16 còn 6 kg sau lô 6.
 */
const STARCH_USAGE: Record<number, [number, number][]> = {
  1: [[12, 19_000]],
  2: [[12, 1_000], [13, 18_000]],
  3: [[13, 7_000], [14, 12_000]],
  4: [[14, 13_000], [15, 6_000]],
  5: [[15, 19_000]],
  6: [[16, 19_000]],
};

function completedBatch(no: number): Batch {
  const at = `2026-12-0${no + 2}T${String(9 + no).padStart(2, '0')}:30:00+07:00`;
  const usages: BagUsage[][] = [
    [usage('LOT2026-0094', no, 25_000)],
    STARCH_USAGE[no].map(([seq, g]) => usage('LOT2026-0118', seq, g)),
    [usage('LOT2026-0097', 4, 900)],
    [usage('LOT2026-0088', 4, 1_200)],
  ];
  return {
    no,
    status: BatchStatus.COMPLETED,
    fgLotCode: `TP2026-012-${String(no).padStart(2, '0')}`,
    completedAt: at,
    items: BOM_PARACETAMOL.map((b, i) => ({
      ...b,
      actualG: usages[i].reduce((sum, u) => sum + u.takeG, 0),
      weighedAt: at,
      weighedBy: 'Nguyễn Thị Lan',
      usages: usages[i],
    })),
  };
}

export const SEED_ORDERS: ProductionOrder[] = [
  {
    code: 'LSX-2026-012', productName: 'Paracetamol 500 mg (viên nén)', status: 'RELEASED', batchCount: 20,
    bom: BOM_PARACETAMOL, createdBy: 'Phạm Quốc Bảo', createdAt: '2026-12-01T08:00:00+07:00', releasedAt: '2026-12-02T08:00:00+07:00',
    batches: Array.from({ length: 20 }, (_, i): Batch => {
      const no = i + 1;
      if (no <= 6) return completedBatch(no);
      if (no === 7) {
        return {
          no, status: BatchStatus.DISPENSING,
          items: BOM_PARACETAMOL.map((b, idx) =>
            idx === 0
              ? { ...b, actualG: 25_000, weighedAt: '2026-12-10T08:20:00+07:00', weighedBy: 'Nguyễn Thị Lan', usages: [usage('LOT2026-0125', 1, 25_000)] }
              : { ...b, usages: [] },
          ),
        };
      }
      return { no, status: BatchStatus.PLANNED, items: BOM_PARACETAMOL.map((b) => ({ ...b, usages: [] })) };
    }),
  },
  {
    code: 'LSX-2026-013', productName: 'Paracetamol 500 mg (viên nén)', status: 'DRAFT', batchCount: 20,
    bom: BOM_PARACETAMOL, createdBy: 'Phạm Quốc Bảo', createdAt: '2026-12-09T15:00:00+07:00',
    batches: [],
  },
];

export const SEED_ISSUES: IssueRecord[] = [
  { id: 'iss-1', orderCode: 'LSX-2026-012', batchNo: 7, materialName: 'Paracetamol (Acetaminophen) BP', bagQr: bagQr('LOT2026-0125', 1), by: 'Nguyễn Thị Lan', at: '2026-12-10T08:05:00+07:00' },
];

export const SEED_OVERRIDES: OverrideRequest[] = [
  {
    id: 'ovr-0097', orderCode: 'LSX-2026-012', batchNo: 7, materialName: 'Magnesi stearat', lotCode: 'LOT2026-0097',
    pickedBagQr: bagQr('LOT2026-0097', 5), expectedBagQr: bagQr('LOT2026-0097', 4), violation: 'OPEN_BAG_FIRST',
    reason: 'Bao 04/08 đặt phía trong pallet, bị kẹt dưới chồng hàng nặng; xin lấy bao 05/08 để kịp ca pha chế.',
    requestedBy: 'Nguyễn Thị Lan', requestedAt: '2026-12-10T08:52:00+07:00', status: 'PENDING',
  },
  {
    id: 'ovr-0088', orderCode: 'LSX-2026-012', batchNo: 6, materialName: 'Natri croscarmellose', lotCode: 'LOT2026-0088',
    pickedBagQr: bagQr('LOT2026-0088', 5), expectedBagQr: bagQr('LOT2026-0088', 4), violation: 'OPEN_BAG_FIRST',
    reason: 'Bao 04/10 rách nhẹ miệng bao, chờ QC đánh giá; xin dùng bao 05/10 cùng HSD.',
    requestedBy: 'Nguyễn Thị Lan', requestedAt: '2026-12-08T10:15:00+07:00', status: 'REJECTED',
    decidedBy: 'Phạm Quốc Bảo', decidedAt: '2026-12-08T10:21:00+07:00', decisionNote: 'Bao 04/10 đã kiểm tra, dùng được — lấy đúng thứ tự.',
  },
];

export const SEED_AUDIT: AuditEntry[] = [
  { id: 'a1', at: '2026-12-10T08:52:00+07:00', username: 'thukho1', fullName: 'Nguyễn Thị Lan', role: Role.THU_KHO_1, action: AuditAction.CREATE, entity: 'override_requests', entityId: 'ovr-0097', summary: 'Xin duyệt ngoại lệ xuất kho LOT2026-0097', after: { status: 'PENDING', pickedBag: '05/08', expectedBag: '04/08' }, ip: '10.10.2.41', device: 'Tablet Samsung Tab A9+ · Chrome' },
  { id: 'a2', at: '2026-12-10T08:20:00+07:00', username: 'thukho1', fullName: 'Nguyễn Thị Lan', role: Role.THU_KHO_1, action: AuditAction.UPDATE, entity: 'batch_dispensing_items', entityId: 'LSX-2026-012/07/1', summary: 'Cân Paracetamol lô 7/20: 25 kg', before: { actualG: null }, after: { actualG: 25_000 }, ip: '10.10.2.41', device: 'Tablet Samsung Tab A9+ · Chrome' },
  { id: 'a3', at: '2026-12-10T00:00:00+07:00', username: 'system', fullName: 'Cron 00:00', role: Role.ADMIN, action: AuditAction.STATE_CHANGE, entity: 'stock_lots', entityId: 'LOT2026-0123', summary: 'Gắn cờ chờ QC > 7 ngày (BR-JOB-03)', before: { qcOverdue: false }, after: { qcOverdue: true }, ip: '127.0.0.1', device: 'jobs' },
  { id: 'a4', at: '2026-12-09T16:30:00+07:00', username: 'thukho1', fullName: 'Nguyễn Thị Lan', role: Role.THU_KHO_1, action: AuditAction.STATE_CHANGE, entity: 'receipts', entityId: 'PKC-2026-1202', summary: 'Xác nhận nhập kho lớp 2 → tạo LOT2026-0131', before: { status: 'PORT_CONFIRMED' }, after: { status: 'WAREHOUSE_CONFIRMED', lotCode: 'LOT2026-0131' }, ip: '10.10.2.41', device: 'Tablet Samsung Tab A9+ · Chrome' },
  { id: 'a5', at: '2026-12-06T00:00:00+07:00', username: 'system', fullName: 'Cron 00:00', role: Role.ADMIN, action: AuditAction.STATE_CHANGE, entity: 'stock_bags', entityId: 'LOT2026-0061-11..12', summary: '2 bao quá hạn → EXPIRED (BR-JOB-01)', before: { status: 'AVAILABLE' }, after: { status: 'EXPIRED' }, ip: '127.0.0.1', device: 'jobs' },
  { id: 'a6', at: '2026-11-20T15:40:00+07:00', username: 'qc', fullName: 'Võ Thị Thu Hằng', role: Role.QC, action: AuditAction.STATE_CHANGE, entity: 'stock_lots', entityId: 'LOT2026-0109', summary: 'QC Không đạt → Tem Đỏ, khóa vĩnh viễn', before: { status: 'QUARANTINE', qcLabel: 'VANG' }, after: { status: 'REJECTED', qcLabel: 'DO' }, ip: '10.10.1.12', device: 'PC · Edge' },
];

export const SEED_API_KEYS: ApiKeyRecord[] = [
  { id: 'k1', name: 'Phần mềm kế toán MISA (đọc tồn)', prefix: 'hgw_live_7Q2c', createdAt: '2026-11-15T09:00:00+07:00', createdBy: 'Đặng Hoàng Nam' },
  { id: 'k2', name: 'Thử nghiệm Power BI', prefix: 'hgw_live_k91X', createdAt: '2026-10-02T14:00:00+07:00', createdBy: 'Đặng Hoàng Nam', revokedAt: '2026-11-01T08:00:00+07:00' },
];
