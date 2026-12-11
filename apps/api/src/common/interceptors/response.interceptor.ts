import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, map } from 'rxjs';
import { requestContext } from '../context/request-context';

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

function isPaged(v: unknown): v is PagedResult<unknown> {
  return (
    typeof v === 'object' && v !== null &&
    'items' in v && 'page' in v && 'pageSize' in v && 'total' in v
  );
}

/** Bọc kết quả controller thành { success:true, data, meta } (docs/05 §2). */
@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(_ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      map((result: unknown) => {
        const requestId = requestContext.get()?.requestId;
        if (isPaged(result)) {
          const { items, page, pageSize, total } = result;
          return { success: true, data: items, meta: { page, pageSize, total, requestId } };
        }
        return { success: true, data: result ?? null, meta: { requestId } };
      }),
    );
  }
}
