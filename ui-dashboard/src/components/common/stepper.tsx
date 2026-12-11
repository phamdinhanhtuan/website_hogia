"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Bộ đếm nút lớn cho Tablet (công nhân đeo găng): [−] số [+]. */
export function Stepper({
  value,
  onChange,
  min = 0,
  max = 9999,
  label,
  className,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  label: string;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-2", className)} role="group" aria-label={label}>
      <Button type="button" variant="outline" className="size-14 rounded-xl" onClick={() => onChange(Math.max(min, value - 1))} aria-label={`Giảm ${label}`} disabled={value <= min}>
        <Minus className="size-5" />
      </Button>
      <input
        type="text"
        inputMode="numeric"
        value={value}
        aria-label={label}
        onChange={(e) => {
          const n = Number(e.target.value.replace(/\D/g, ""));
          if (Number.isFinite(n)) onChange(Math.min(max, Math.max(min, n)));
        }}
        className="h-14 w-24 rounded-xl border bg-background text-center text-2xl font-semibold tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      />
      <Button type="button" variant="outline" className="size-14 rounded-xl" onClick={() => onChange(Math.min(max, value + 1))} aria-label={`Tăng ${label}`} disabled={value >= max}>
        <Plus className="size-5" />
      </Button>
    </div>
  );
}
