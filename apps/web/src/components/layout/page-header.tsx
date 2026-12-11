import type { ReactNode, Ref } from 'react';
import { Lock } from 'lucide-react';

/**
 * Tiêu đề trang PC: hành động cấp trang ở góc trên phải, Primary cuối cùng bên phải (04 §2.2).
 * - `actionsHint`: lý do nút trang đang khóa, hiện thành dòng chữ (03-buttons §3) — nút disabled không nhận focus nên tooltip không đủ cho bàn phím.
 * - `headingRef`: cho phép chuyển focus tới tiêu đề khi đổi "màn con" trong cùng trang (VD danh sách ↔ form).
 */
export function PageHeader({
  title,
  description,
  actions,
  actionsHint,
  headingRef,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  actionsHint?: string;
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start gap-4">
      <div className="min-w-0 flex-1 basis-64">
        <h1 ref={headingRef} tabIndex={headingRef ? -1 : undefined} className="text-h1">
          {title}
        </h1>
        {description && <div className="mt-1 text-text-muted">{description}</div>}
      </div>
      {actions && (
        <div className="flex max-w-full flex-col items-end gap-2">
          <div className="flex max-w-full flex-wrap items-center justify-end gap-[var(--gap-buttons)]">{actions}</div>
          {actionsHint && (
            <p className="flex max-w-md items-center gap-2 text-right text-caption text-text-muted">
              <Lock aria-hidden className="size-4 shrink-0" />
              {actionsHint}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
