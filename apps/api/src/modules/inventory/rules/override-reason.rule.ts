import { ErrorCode } from '../../../common/constants/error-codes';
import { OVERRIDE_REASON_MIN_LENGTH } from '../../../common/constants/thresholds';
import { AppException } from '../../../common/utils/app.exception';

/** BR-FEFO-03: lý do xin duyệt ngoại lệ phải ≥ 20 ký tự (không tính khoảng trắng đầu/cuối). */
export function assertOverrideReason(reason: string): string {
  const trimmed = (reason ?? '').trim();
  if (trimmed.length < OVERRIDE_REASON_MIN_LENGTH) {
    throw new AppException(
      ErrorCode.OVERRIDE_REASON_TOO_SHORT,
      `Lý do phải có ít nhất ${OVERRIDE_REASON_MIN_LENGTH} ký tự`,
      { min: OVERRIDE_REASON_MIN_LENGTH, actual: trimmed.length },
    );
  }
  return trimmed;
}
