import { Pill } from "lucide-react";
import { cn } from "@/lib/utils";

/** Ô vuông vàng + chữ đậm, theo logo của template Muro. `inverted` dùng trên nền tối. */
export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand text-brand-foreground">
        <Pill className="size-4.5" />
      </span>
      <span className="flex flex-col leading-tight group-data-[collapsible=icon]:hidden">
        <span className="text-base font-semibold tracking-tight">HOGIA WMS</span>
        <span className={cn("text-[11px]", inverted ? "text-hero-foreground/60" : "text-muted-foreground")}>
          Kho Nguyên liệu Dược phẩm
        </span>
      </span>
    </span>
  );
}
