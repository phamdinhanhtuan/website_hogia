import { HttpException } from '@nestjs/common';
import { ERROR_HTTP_STATUS, ErrorCode } from '../constants/error-codes';

/** Lỗi nghiệp vụ có mã ổn định. Dùng thay `throw new Error()` (docs/04 §8). */
export class AppException extends HttpException {
  constructor(
    public readonly code: ErrorCode,
    message: string,
    public readonly details?: Record<string, unknown>,
  ) {
    super({ code, message, details }, ERROR_HTTP_STATUS[code]);
  }
}
