import { cn } from "@/lib/utils";

/**
 * Thanh hành động dính đáy màn (docs/design-system/04-button-placement §1.2, §3).
 *
 *   [back: Ghost Hủy/Quay lại] [secondary] ……… note ……… [risk: Warning/Danger] ≥24px [primary]
 *
 * - `primary`: đúng 1 nút Primary hoặc Confirm, đặt `size="lg"` (Tablet 64px).
 * - `risk` cách `primary` ≥ 24px; riêng cặp QC Đạt/Không đạt dùng `wideRiskGap` (≥ 48px, §4).
 * - `note`: lý do nút bị khóa hoặc tình trạng hiện tại (03-buttons: nút khóa phải có lý do).
 * Chiều cao, đệm, khoảng cách nút lấy từ class `.action-bar` và biến của tokens.css.
 */
export function ActionBar({
  back,
  secondary,
  note,
  risk,
  primary,
  wideRiskGap = false,
  className,
}: {
  back?: React.ReactNode;
  secondary?: React.ReactNode;
  note?: React.ReactNode;
  risk?: React.ReactNode;
  primary?: React.ReactNode;
  wideRiskGap?: boolean;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label="Thao tác"
      data-slot="action-bar"
      className={cn(
        "action-bar z-30 col-span-12 -mx-4 -mb-4 flex-wrap sm:-mx-6 sm:-mb-6 md:rounded-b-xl",
        className,
      )}
    >
      {(back || secondary) && (
        <div className="flex flex-wrap items-center gap-[var(--gap-buttons)]">
          {back}
          {secondary}
        </div>
      )}
      <div className="spacer min-w-0">
        {note && <p className="text-sm text-muted-foreground">{note}</p>}
      </div>
      {(risk || primary) && (
        <div className="flex flex-wrap items-center gap-[var(--gap-buttons)]">
          {risk && (
            <div className={cn("flex flex-wrap items-center gap-[var(--gap-buttons)]", wideRiskGap ? "mr-8" : "mr-2")}>
              {risk}
            </div>
          )}
          {primary}
        </div>
      )}
    </div>
  );
}
