import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';

/** Emits audit events; connect this to an append-only database/event sink. */
@Injectable()
export class AuditTrailInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest();
    const startedAt = Date.now();
    return next.handle().pipe(tap({
      next: () => console.info(JSON.stringify({
        type: 'AUDIT', userId: req.user?.sub ?? null, method: req.method,
        path: req.originalUrl, status: 'SUCCESS', durationMs: Date.now() - startedAt,
      })),
      error: (error) => console.error(JSON.stringify({
        type: 'AUDIT', userId: req.user?.sub ?? null, method: req.method,
        path: req.originalUrl, status: 'ERROR', message: error?.message,
        durationMs: Date.now() - startedAt,
      })),
    }));
  }
}
