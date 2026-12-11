/** Định dạng response chuẩn (docs/05 §2). */
export interface ApiMeta {
  requestId?: string;
  page?: number;
  pageSize?: number;
  total?: number;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: ApiMeta;
}

export interface ApiErrorBody {
  success: false;
  error: { code: string; message: string; details?: unknown };
  meta?: ApiMeta;
}
