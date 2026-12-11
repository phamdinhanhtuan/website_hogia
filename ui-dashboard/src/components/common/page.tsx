import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import type { LucideIcon } from "lucide-react";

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
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-2xl font-medium tracking-[-0.03em] text-balance sm:text-3xl">{title}</h1>
        {description && <p className="max-w-3xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/** Thẻ bo xl, viền mảnh: kiểu card của Studio Admin. */
export function Panel({ className, children }: { className?: string; children: React.ReactNode }) {
  return <Card className={cn("gap-0 rounded-xl py-0 shadow-none ring-0 border", className)}>{children}</Card>;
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

// Nguồn: next-shadcn-admin-dashboard (MIT) — dashboard/default/_components/metric-cards.tsx
// Ô icon nhỏ có viền, số lớn chữ vừa. Màu icon theo mức cảnh báo (token).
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
      ? "border-danger/20 bg-danger/10 text-danger-ink"
      : tone === "caution"
        ? "border-caution/25 bg-caution/12 text-caution-ink"
        : tone === "warning"
          ? "border-warning/30 bg-warning/20 text-warning-ink"
          : tone === "success"
            ? "border-success/25 bg-success/12 text-success-ink"
            : tone === "info"
              ? "border-info/25 bg-info/12 text-info-ink"
              : "bg-muted text-muted-foreground";
  return (
    <MetricPanel>
      <CardContent className="flex h-full flex-col gap-3 p-5">
        <div className="flex items-center gap-2">
          <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg border", ring)}>
            <Icon className="size-4" />
          </span>
          <p className="text-sm text-muted-foreground">{title}</p>
        </div>
        <p className="text-3xl leading-none font-medium tracking-tight tabular-nums">
          {value}
          {unit && <span className="ml-1 text-base font-normal text-muted-foreground">{unit}</span>}
        </p>
        {hint && <div className="mt-auto text-xs leading-relaxed text-muted-foreground">{hint}</div>}
        {footer}
      </CardContent>
    </MetricPanel>
  );
}

/** Khung thẻ số liệu: nền trắng, viền mảnh (không gradient theo 01-colors §8). */
export function MetricPanel({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <Panel className={cn("h-full", className)}>{children}</Panel>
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
