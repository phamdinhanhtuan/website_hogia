/** Các ngưỡng nghiệp vụ lấy từ WBS. Đổi ở đây, không rải số "magic" trong code. */
export const OCR_CONFIDENCE_THRESHOLD = 0.85; // BR-RCV-03
export const OCR_CONFIDENCE_DANGER_THRESHOLD = 0.7; // chia mức đỏ/vàng ở UI (cần chốt với BA)
export const OVERRIDE_REASON_MIN_LENGTH = 20; // BR-FEFO-03
export const NEAR_EXPIRY_DAYS = 90; // BR-JOB-02
export const QC_PENDING_WARNING_DAYS = 7; // BR-JOB-03
export const SESSION_IDLE_TIMEOUT_MINUTES_DEFAULT = 15; // BR-AUTH-03
export const BATCHES_PER_ORDER = 20; // BR-PRD-01
export const MATERIALS_PER_BATCH = 4; // BR-PRD-01
