/** Thông điệp lỗi hiển thị cho người dùng (ApiError của api-client cũng là Error — docs/05 §4). */
export function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return 'Có lỗi không xác định. Vui lòng thử lại.';
}
