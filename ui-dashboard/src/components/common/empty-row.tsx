import { SearchX } from "lucide-react";
import { TableCell, TableRow } from "@/components/ui/table";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

/** Dòng trống của bảng khi bộ lọc không ra kết quả: nói rõ vì sao trống và cần làm gì (AGENTS.md 6.6). */
export function EmptyRow({ colSpan, title, hint }: { colSpan: number; title: string; hint: string }) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell colSpan={colSpan} className="p-0">
        <Empty className="py-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchX />
            </EmptyMedia>
            <EmptyTitle>{title}</EmptyTitle>
            <EmptyDescription>{hint}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </TableCell>
    </TableRow>
  );
}
