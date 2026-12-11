"use client";

import { usePathname } from "next/navigation";
import { sectionOf } from "@/lib/nav";

/** Nhãn nhóm dạng viên thuốc phía trên H1 (kiểu "What we do" của Muro), lấy từ menu nên không phải khai báo từng trang. */
export function SectionChip() {
  const section = sectionOf(usePathname());
  if (!section) return null;
  return (
    <span className="inline-flex w-fit items-center gap-1.5 rounded-full border bg-background px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
      <span aria-hidden className="size-1.5 rounded-full bg-brand" />
      {section.label}
    </span>
  );
}
