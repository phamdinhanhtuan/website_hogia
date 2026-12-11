import { PseudoQr } from "@/components/common/pseudo-qr";
import { formatDate } from "@/lib/dates";
import { formatWeight } from "@/lib/weight";
import { cn } from "@/lib/utils";

/** Layout tem nhiệt chuẩn 50×30mm (WBS 3.2): mã bao, tên NL, quy cách, mã lô, HSD. */
export function BagLabel({
  qr,
  material,
  spec,
  lot,
  exp,
  className,
}: {
  qr: string;
  material: string;
  spec: number;
  lot: string;
  exp: string;
  className?: string;
}) {
  return (
    <div className={cn("print-label flex aspect-[5/3] w-full items-stretch gap-2 rounded-lg border bg-white p-2 text-black print:rounded-none print:border-0", className)}>
      <PseudoQr value={qr} className="h-full w-auto shrink-0 bg-white text-black [--background:white]" />
      <div className="flex min-w-0 flex-1 flex-col justify-between font-mono leading-tight">
        <p className="truncate text-[10px] font-bold">{qr}</p>
        <p className="truncate text-[11px] font-semibold font-sans">{material}</p>
        <div className="grid grid-cols-2 gap-x-1 text-[9px]">
          <span>QC: {formatWeight(spec)}</span>
          <span className="truncate">Lô: {lot}</span>
          <span className="col-span-2">HSD: {formatDate(exp)}</span>
        </div>
      </div>
    </div>
  );
}
