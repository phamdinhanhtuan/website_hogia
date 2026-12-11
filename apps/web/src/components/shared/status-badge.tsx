import type { LucideIcon } from 'lucide-react';
import {
  CircleCheck,
  CircleDashed,
  CircleSlash,
  CircleX,
  Clock,
  Hourglass,
  PackageCheck,
  PackageOpen,
  ShieldAlert,
  Tag,
  TriangleAlert,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { BagStatus, LotStatus, type QcTagColor } from '@/types/inventory';

type Tone = 'neutral' | 'neutral-strong' | 'vang' | 'xanh' | 'do' | 'in-use' | 'expired' | 'damaged' | 'pending';

/** Màu badge theo 01-colors §7 (+ các trạng thái docs chưa định màu — xem ghi chú quyết định). */
const TONE: Record<Tone, string> = {
  neutral: 'bg-surface-muted text-text border border-border',
  'neutral-strong': 'bg-text-muted text-text-inverse',
  vang: 'bg-tag-vang text-tag-vang-fg',
  xanh: 'bg-tag-xanh text-tag-xanh-fg',
  do: 'bg-tag-do text-tag-do-fg',
  'in-use': 'bg-primary-100 text-primary-700',
  expired: 'bg-danger text-text-inverse',
  damaged: 'bg-warning text-text-inverse',
  pending: 'bg-info-soft text-info-fg border border-info',
};

const BAG: Record<BagStatus, { label: string; tone: Tone; icon: LucideIcon }> = {
  [BagStatus.CREATED]: { label: 'Mới tạo', tone: 'neutral', icon: CircleDashed },
  [BagStatus.LABELED]: { label: 'Đã dán tem', tone: 'neutral', icon: Tag },
  [BagStatus.CROSS_CHECKED]: { label: 'Đã kiểm chéo', tone: 'neutral', icon: PackageCheck },
  [BagStatus.QUARANTINE]: { label: 'Biệt trữ', tone: 'vang', icon: ShieldAlert },
  [BagStatus.AVAILABLE]: { label: 'Đạt', tone: 'xanh', icon: CircleCheck },
  [BagStatus.IN_USE]: { label: 'Dùng dở', tone: 'in-use', icon: PackageOpen },
  [BagStatus.CONSUMED]: { label: 'Đã dùng hết', tone: 'neutral-strong', icon: CircleSlash },
  [BagStatus.EXPIRED]: { label: 'Hết hạn', tone: 'expired', icon: Clock },
  [BagStatus.REJECTED]: { label: 'Không đạt', tone: 'do', icon: CircleX },
  [BagStatus.DAMAGED]: { label: 'Bao hỏng', tone: 'damaged', icon: TriangleAlert },
};

const LOT: Record<LotStatus, { label: string; tone: Tone; icon: LucideIcon }> = {
  [LotStatus.CREATED]: { label: 'Chờ bóc tách', tone: 'neutral', icon: CircleDashed },
  [LotStatus.PENDING_APPROVAL]: { label: 'Chờ duyệt biệt trữ', tone: 'pending', icon: Hourglass },
  [LotStatus.QUARANTINE]: { label: 'Biệt trữ', tone: 'vang', icon: ShieldAlert },
  [LotStatus.AVAILABLE]: { label: 'Đạt', tone: 'xanh', icon: CircleCheck },
  [LotStatus.REJECTED]: { label: 'Không đạt', tone: 'do', icon: CircleX },
};

function Pill({ tone, icon: Icon, label, className }: { tone: Tone; icon: LucideIcon; label: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-label whitespace-nowrap',
        '[[data-density=compact]_&]:h-7 [[data-density=compact]_&]:px-2.5',
        TONE[tone],
        className,
      )}
    >
      <Icon aria-hidden className="size-4 shrink-0" />
      {label}
    </span>
  );
}

export function BagStatusBadge({ status, className }: { status: BagStatus; className?: string }) {
  const s = BAG[status];
  return <Pill tone={s.tone} icon={s.icon} label={s.label} className={className} />;
}

export function LotStatusBadge({ status, className }: { status: LotStatus; className?: string }) {
  const s = LOT[status];
  return <Pill tone={s.tone} icon={s.icon} label={s.label} className={className} />;
}

const QC_TAG: Record<QcTagColor, { label: string; meaning: string; tone: Tone; icon: LucideIcon }> = {
  VANG: { label: 'Tem Vàng', meaning: 'Biệt trữ — khóa xuất, chờ QC', tone: 'vang', icon: ShieldAlert },
  XANH: { label: 'Tem Xanh', meaning: 'QC Đạt — được xuất kho', tone: 'xanh', icon: CircleCheck },
  DO: { label: 'Tem Đỏ', meaning: 'QC Không đạt — khóa vĩnh viễn', tone: 'do', icon: CircleX },
};

/** Huy hiệu Tem QC lớn (cao 40px) ở trang chi tiết lô — 07-components §Badge. CHỈ dùng cho trạng thái QC. */
export function QcTag({ color, className }: { color: QcTagColor; className?: string }) {
  const t = QC_TAG[color];
  const Icon = t.icon;
  return (
    <span className={cn('inline-flex h-10 items-center gap-2 rounded-md px-4 font-bold', TONE[t.tone], className)}>
      <Icon aria-hidden className="size-6" />
      <span>{t.label}</span>
      <span className="font-normal">· {t.meaning}</span>
    </span>
  );
}
