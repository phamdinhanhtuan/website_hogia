import Link from 'next/link';
import { FileQuestion } from 'lucide-react';

export default function NotFound() {
  return (
    <main data-density="touch" className="flex min-h-dvh items-center justify-center bg-bg p-6">
      <div className="w-full max-w-[560px] rounded-lg border border-border bg-surface p-8 text-center shadow-card">
        <FileQuestion aria-hidden className="mx-auto size-12 text-text-muted" />
        <h1 className="mt-4 text-h1">Không tìm thấy trang</h1>
        <p className="mt-2 text-text-muted">Đường dẫn không tồn tại hoặc chức năng chưa được triển khai.</p>
        <Link
          href="/login"
          className="mt-8 inline-flex h-btn-lg min-w-[160px] items-center justify-center rounded-md bg-primary-600 px-7 text-[20px] font-semibold text-text-inverse hover:bg-primary-700"
        >
          Về trang chính
        </Link>
      </div>
    </main>
  );
}
