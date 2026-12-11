/**
 * Cấu hình frontend (đọc từ biến môi trường NEXT_PUBLIC_*; xem apps/web/.env.example).
 */
export type DataMode = 'mock' | 'api';

/** Tên ứng dụng và mẫu tiêu đề tab: "Tồn kho & cảnh báo · HOGIA WMS" (WCAG 2.4.2). */
export const APP_NAME = 'HOGIA WMS';
export const TITLE_TEMPLATE = `%s · ${APP_NAME}`;

/**
 * Kiểu bản dựng (NEXT_PUBLIC_DATA_MODE):
 * - "mock" (mặc định, máy dev): chọn được Dữ liệu demo hoặc Backend thật, mặc định là demo.
 * - "api" (môi trường thật): chỉ Backend — ẩn công tắc nguồn dữ liệu, bỏ phiên demo cũ, /dev trả 404,
 *   tránh in tem/thao tác trên dữ liệu mẫu.
 * - "demo" (trang trình diễn, chưa có Backend, ví dụ Vercel): chỉ Dữ liệu demo — không hiện lựa chọn Backend.
 */
const BUILD_MODE = process.env.NEXT_PUBLIC_DATA_MODE;

/** Chế độ dữ liệu mặc định. "mock" = demo local, không gọi Backend nghiệp vụ. */
export const DEFAULT_DATA_MODE: DataMode = BUILD_MODE === 'api' ? 'api' : 'mock';

/** Có cho chọn "Dữ liệu demo" không (mọi bản dựng trừ "api"). */
export const DEMO_ALLOWED = BUILD_MODE !== 'api';

/** Có cho gọi Backend thật không (mọi bản dựng trừ "demo"). */
export const API_ALLOWED = BUILD_MODE !== 'demo';

/** Base URL của API Backend (docs/05 §1). */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3000/api/v1';

/** BR-AUTH-03: không thao tác 15 phút → khóa phiên. Chỉ ghi đè khi cần thử nghiệm. */
const idleMinutes = Number.parseInt(process.env.NEXT_PUBLIC_IDLE_TIMEOUT_MINUTES ?? '', 10);
export const IDLE_TIMEOUT_MS = (Number.isSafeInteger(idleMinutes) && idleMinutes > 0 ? idleMinutes : 15) * 60_000;

/** Gửi heartbeat tối đa 1 lần/phút khi người dùng còn thao tác (chế độ API). */
export const HEARTBEAT_INTERVAL_MS = 60_000;

/** Quá thời gian này mà Backend chưa phản hồi → báo lỗi mạng, không để nút kẹt "đang xử lý". */
export const REQUEST_TIMEOUT_MS = 15_000;

/**
 * BR-QR-04: cấu hình "bắt buộc chụp ảnh minh chứng dán tem". Giá trị mặc định đề xuất = bắt buộc;
 * nơi cấu hình (Admin / biến môi trường) chờ BA chốt — docs/ui-ux/OPEN_QUESTIONS.md.
 */
export const LABEL_PHOTO_REQUIRED = process.env.NEXT_PUBLIC_LABEL_PHOTO_REQUIRED !== 'false';

/** Khổ tem nhiệt (mm) — đề xuất 70×50, chờ xác nhận theo máy in Zebra/TSC/Xprinter thực tế. */
export const LABEL_SIZE_MM = { w: 70, h: 50 } as const;
