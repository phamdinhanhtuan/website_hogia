import { cn } from "@/lib/utils";
import { ALERT_LEVEL, LOT_STATUS, type AlertLevel, type LotStatus } from "@/lib/mock-data";

export type Tone = "neutral" | "success" | "warning" | "caution" | "danger" | "info";

const TONE: Record<Tone, string> = {
  neutral: "bg-muted text-muted-foreground",
  success: "bg-success/12 text-success-ink",
  warning: "bg-warning/20 text-warning-ink",
  caution: "bg-caution/15 text-caution-ink",
  danger: "bg-danger/12 text-danger-ink",
  info: "bg-info/12 text-info-ink",
};

const DOT: Record<Tone, string> = {
  neutral: "bg-muted-foreground/50",
  success: "bg-success",
  warning: "bg-warning",
  caution: "bg-caution",
  danger: "bg-danger",
  info: "bg-info",
};

/** Nhãn trạng thái dạng viên thuốc, phong cách badge nhạt của template. */
export function Pill({ tone = "neutral", dot = true, className, children }: { tone?: Tone; dot?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap", TONE[tone], className)}>
      {dot && <span className={cn("size-1.5 shrink-0 rounded-full", DOT[tone])} />}
      {children}
    </span>
  );
}

export const alertTone = (level: AlertLevel): Tone =>
  level === "DO" ? "danger" : level === "CAM" ? "caution" : level === "VANG" ? "warning" : "neutral";

export function AlertDot({ level, className }: { level: AlertLevel; className?: string }) {
  return <span className={cn("inline-block size-2 shrink-0 rounded-full", DOT[level ? alertTone(level) : "info"], className)} />;
}

export function AlertBadge({ level }: { level: AlertLevel }) {
  if (!level) return <Pill tone="success">Bình thường</Pill>;
  return <Pill tone={alertTone(level)}>{ALERT_LEVEL[level].label}</Pill>;
}

const LOT_TONE: Record<LotStatus, Tone> = {
  CHO_DUYET: "info",
  BIET_TRU: "warning",
  DAT: "success",
  KHONG_DAT: "danger",
  HET_HAN: "danger",
};

export function LotStatusBadge({ status }: { status: LotStatus }) {
  return <Pill tone={LOT_TONE[status]}>{LOT_STATUS[status].label}</Pill>;
}

/** Tem màu dán trên bao (WBS 3.4): Vàng = Biệt trữ, Xanh = Đạt, Đỏ = Không đạt/hết hạn. */
export function TemSwatch({ tem, className }: { tem?: "Vàng" | "Xanh" | "Đỏ"; className?: string }) {
  if (!tem) return <span className="text-xs text-muted-foreground">—</span>;
  // Màu tem QC bất biến (tokens.css: --tag-vang / --tag-xanh / --tag-do)
  const cls = tem === "Vàng" ? "bg-tag-vang" : tem === "Xanh" ? "bg-tag-xanh" : "bg-tag-do";
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", className)}>
      <span className={cn("h-3.5 w-5 rounded-[3px] ring-1 ring-foreground/10", cls)} />
      Tem {tem}
    </span>
  );
}
