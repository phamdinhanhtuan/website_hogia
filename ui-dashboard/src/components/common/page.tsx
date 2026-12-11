import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import type { LucideIcon } from "lucide-react";
import { SectionChip } from "@/components/common/section-chip";

/** Vùng nội dung: lưới 12 cột, p-6, max-w-7xl — giữ đúng nhịp của dashboard-shell-01. */
export function PageBody({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto grid w-full max-w-7xl grid-cols-12 gap-4 p-4 sm:gap-6 sm:p-6", className)}>{children}</div>;
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="col-span-12 flex flex-wrap items-end justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-2">
        <SectionChip />
        <h1 className="text-2xl font-medium tracking-[-0.03em] text-balance sm:text-3xl">{title}</h1>
        {description && <p className="max-w-3xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/** Thẻ bo 2xl, viền mảnh, không đổ bóng — kiểu card của template. */
export function Panel({ className, children }: { className?: string; children: React.ReactNode }) {
  return <Card className={cn("gap-0 rounded-2xl py-0 shadow-none ring-0 border", className)}>{children}</Card>;
}

export function PanelHead({ title, description, action, className }: { title: React.ReactNode; description?: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-3 px-5 pt-5 pb-4 sm:px-6", className)}>
      <div className="min-w-0">
        <h2 className="text-base font-semibold sm:text-lg">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({
  title,
  value,
  unit,
  hint,
  icon: Icon,
  tone,
  footer,
}: {
  title: string;
  value: React.ReactNode;
  unit?: string;
  hint?: React.ReactNode;
  icon: LucideIcon;
  tone?: "danger" | "caution" | "warning" | "success" | "info";
  footer?: React.ReactNode;
}) {
  const ring =
    tone === "danger"
      ? "bg-danger/10 text-danger-ink"
      : tone === "caution"
        ? "bg-caution/12 text-caution-ink"
        : tone === "warning"
          ? "bg-warning/20 text-warning-ink"
          : tone === "success"
            ? "bg-success/12 text-success-ink"
            : tone === "info"
              ? "bg-info/12 text-info-ink"
              : "bg-brand text-brand-foreground";
  return (
    <Panel className="h-full">
      <CardContent className="flex h-full flex-col justify-between gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-semibold tabular-nums sm:text-3xl">
              {value}
              {unit && <span className="ml-1 text-base font-medium text-muted-foreground">{unit}</span>}
            </p>
          </div>
          <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", ring)}>
            <Icon className="size-4.5" />
          </span>
        </div>
        {hint && <div className="text-xs leading-relaxed text-muted-foreground">{hint}</div>}
        {footer}
      </CardContent>
    </Panel>
  );
}

export function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("grid gap-0.5", className)}>
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-medium">{children}</span>
    </div>
  );
}
