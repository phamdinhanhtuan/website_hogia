import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Response } from 'express';
import { ErrorCode } from '../constants/error-codes';
import { requestContext } from '../context/request-context';
import { AppException } from '../utils/app.exception';

interface ErrorBody {
  code: ErrorCode;
  message: string;
  details?: unknown;
}

/** Chuẩn hóa mọi lỗi về dạng { success:false, error:{code,message,details}, meta } (docs/05 §2). */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<Response>();
    const requestId = requestContext.get()?.requestId;

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let error: ErrorBody = {
      code: ErrorCode.INTERNAL_ERROR,
      message: 'Lỗi hệ thống. Vui lòng thử lại hoặc liên hệ quản trị.',
    };

    if (exception instanceof AppException) {
      status = exception.getStatus();
      error = { code: exception.code, message: exception.message, details: exception.details };
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse() as { message?: string | string[] } | string;
      const msg = typeof body === 'string' ? body : body.message;
      error = {
        code: status === 400 ? ErrorCode.VALIDATION_ERROR : status === 404 ? ErrorCode.NOT_FOUND
          : status === 401 ? ErrorCode.UNAUTHORIZED : status === 403 ? ErrorCode.FORBIDDEN_ROLE
          : ErrorCode.INTERNAL_ERROR,
        message: Array.isArray(msg) ? 'Dữ liệu không hợp lệ' : (msg ?? exception.message),
        details: Array.isArray(msg) ? { errors: msg } : undefined,
      };
    } else {
      this.logger.error(
        `[${requestId}] Unhandled: ${exception instanceof Error ? exception.stack : String(exception)}`,
      );
    }

    res.status(status).json({ success: false, error, meta: { requestId } });
  }
}
