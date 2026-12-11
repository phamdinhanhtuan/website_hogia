'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { EmptyState } from '@/components/feedback/state-panels';
import { cn } from '@/lib/cn';
import { Pagination } from './pagination';

export interface Column<T> {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  align?: 'left' | 'right';
  /** Cho phép sắp xếp theo cột (giá trị so sánh). */
  sortValue?: (row: T) => string | number;
  className?: string;
  headerClassName?: string;
}

/**
 * Bảng dữ liệu chuẩn PC (06-screens-pc): hàng 40px, header đậm nền surface-muted, hover primary-50,
 * số căn phải tabular, phân trang dưới phải 20/50/100, trạng thái rỗng có icon + mô tả.
 * Cột "Thao tác" (nếu có) đặt cuối cùng bên phải.
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  caption,
  empty,
  rowClassName,
  onRowClick,
  initialPageSize = 20,
  paginate = true,
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  caption: string;
  empty?: ReactNode;
  rowClassName?: (row: T) => string | undefined;
  /** Lối tắt cho chuột (bấm cả dòng). Dòng không nhận focus → màn dùng phải có nút thật trong cột "Thao tác". */
  onRowClick?: (row: T) => void;
  initialPageSize?: number;
  paginate?: boolean;
}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [sort, setSort] = useState<{ key: string; dir: 'asc' | 'desc' } | null>(null);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key);
    if (!col?.sortValue) return rows;
    const get = col.sortValue;
    return [...rows].sort((a, b) => {
      const va = get(a);
      const vb = get(b);
      const r = typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va).localeCompare(String(vb), 'vi');
      return sort.dir === 'asc' ? r : -r;
    });
  }, [rows, sort, columns]);

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const current = Math.min(page, pages);
  const visible = paginate ? sorted.slice((current - 1) * pageSize, current * pageSize) : sorted;

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-card">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-body">
          <caption className="sr-only">{caption}</caption>
          <thead className="bg-surface-muted">
            <tr className="h-10">
              {columns.map((c) => {
                const active = sort?.key === c.key;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}
                    className={cn('px-4 font-semibold whitespace-nowrap', c.align === 'right' && 'text-right', c.headerClassName)}
                  >
                    {c.sortValue ? (
                      <button
                        type="button"
                        onClick={() => setSort(active && sort.dir === 'asc' ? { key: c.key, dir: 'desc' } : { key: c.key, dir: 'asc' })}
                        className={cn('inline-flex items-center gap-1 hover:text-primary-700', c.align === 'right' && 'flex-row-reverse')}
                      >
                        {c.header}
                        {active ? sort.dir === 'asc' ? <ArrowUp aria-hidden className="size-3.5" /> : <ArrowDown aria-hidden className="size-3.5" /> : <ArrowUpDown aria-hidden className="size-3.5 text-text-muted" />}
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn('h-10 border-t border-border hover:bg-primary-50', onRowClick && 'cursor-pointer', rowClassName?.(row))}
              >
                {columns.map((c) => (
                  <td key={c.key} className={cn('px-4 py-2 align-middle', c.align === 'right' && 'text-right tabular', c.className)}>
                    {c.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && <div className="p-4">{empty ?? <EmptyState title="Không có dữ liệu" />}</div>}
      {paginate && rows.length > 0 && (
        <Pagination
          page={current}
          pageSize={pageSize}
          total={sorted.length}
          onPageChange={setPage}
          onPageSizeChange={(s) => {
            setPageSize(s);
            setPage(1);
          }}
          className="border-t border-border px-4 py-2"
        />
      )}
    </div>
  );
}
