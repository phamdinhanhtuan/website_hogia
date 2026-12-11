'use client';

import './globals.css';

/**
 * Lỗi ngay ở layout gốc (error.tsx không bắt được): thay toàn bộ trang nên phải tự có <html lang="vi">.
 * Không dùng component dùng chung (có thể chính chúng gây lỗi) — chỉ HTML + token.
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="vi">
      <body>
        <main data-density="touch" className="flex min-h-dvh items-center justify-center bg-bg p-6">
          <div role="alert" className="w-full max-w-[560px] rounded-lg border border-danger bg-surface p-8 shadow-card">
            <h1 className="text-h1">Ứng dụng gặp lỗi</h1>
            <p className="mt-2 text-text-muted">Không hiển thị được trang. Dữ liệu chưa gửi đi không bị ghi.</p>
            {error.digest && <p className="mt-2 font-mono text-caption text-text-muted">Mã lỗi: {error.digest}</p>}
            <div className="mt-8 flex items-center justify-between gap-[var(--gap-buttons)]">
              <a href="/login" className="inline-flex h-btn-lg items-center rounded-md px-7 font-semibold text-primary-700 hover:bg-surface-muted">
                Về trang đăng nhập
              </a>
              <button
                type="button"
                onClick={reset}
                className="inline-flex h-btn-lg min-w-[160px] items-center justify-center rounded-md bg-primary-600 px-7 font-semibold text-text-inverse hover:bg-primary-700"
              >
                Thử lại
              </button>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
