import { ErrorCode } from '../../../common/constants/error-codes';
import {
  OCR_CONFIDENCE_THRESHOLD,
} from '../../../common/constants/thresholds';
import { AppException } from '../../../common/utils/app.exception';

/**
 * BR-RCV-05: chặn lưu nếu NSX > ngày hiện tại hoặc HSD <= NSX.
 * Ngày dạng YYYY-MM-DD (so sánh chuỗi an toàn với định dạng này).
 */
export function validateMfgExp(mfgDate: string, expDate: string, today: string): string[] {
  const errors: string[] = [];
  const isoDate = /^\d{4}-\d{2}-\d{2}$/;
  if (!isoDate.test(mfgDate) || !isoDate.test(expDate)) {
    return ['NSX/HSD phải có định dạng YYYY-MM-DD'];
  }
  if (mfgDate > today) errors.push('Ngày sản xuất (NSX) không được lớn hơn ngày hiện tại');
  if (expDate <= mfgDate) errors.push('Hạn sử dụng (HSD) phải sau ngày sản xuất (NSX)');
  return errors;
}

export function assertValidMfgExp(mfgDate: string, expDate: string, today: string): void {
  const errors = validateMfgExp(mfgDate, expDate, today);
  if (errors.length > 0) {
    throw new AppException(ErrorCode.INVALID_DATE_RANGE, errors.join('; '), { errors });
  }
}

/** BR-RCV-03: trường có confidence < ngưỡng (0.85) bị đánh dấu cảnh báo. */
export function findLowConfidenceFields(
  confidence: Record<string, number>,
  threshold: number = OCR_CONFIDENCE_THRESHOLD,
): string[] {
  return Object.entries(confidence)
    .filter(([, score]) => score < threshold)
    .map(([field]) => field);
}
