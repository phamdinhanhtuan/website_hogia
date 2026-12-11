import { Pill } from "lucide-react";
import { cn } from "@/lib/utils";

/** Ô vuông màu chính + chữ đậm. `inverted` dùng trên nền đen (sidebar): ô logo đảo thành nền trắng, icon đen. */
export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", inverted ? "bg-hero-foreground text-hero" : "bg-brand text-brand-foreground")}>
        <Pill className="size-4.5" />
      </span>
      <span className="flex flex-col leading-tight group-data-[collapsible=icon]:hidden">
        <span className="text-base font-semibold tracking-tight">HOGIA WMS</span>
        <span className={cn("text-xs", inverted ? "opacity-70" : "text-muted-foreground")}>
          Kho Nguyên liệu Dược phẩm
        </span>
      </span>
    </span>
  );
}
