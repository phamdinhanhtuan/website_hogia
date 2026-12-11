"use client";

import { Fragment, useMemo, useState } from "react";
import { ChevronRight, SearchIcon } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { PageBody, PageHeader, Panel } from "@/components/common/page";
import { AlertBadge, LotStatusBadge, Pill, TemSwatch, type Tone } from "@/components/common/status";
import { BAG_STATUS, LOTS, LOT_STATUS, bagsOf, lotAlert, materialName, type BagStatus, type LotStatus } from "@/lib/mock-data";
import { formatDate } from "@/lib/dates";
import { formatWeight } from "@/lib/weight";
import { cn } from "@/lib/utils";
import { EmptyRow } from "@/components/common/empty-row";

const FILTERS: { key: "ALL" | LotStatus; label: string }[] = [
  { key: "ALL", label: "Tất cả" },
  { key: "DAT", label: "QC Đạt" },
  { key: "BIET_TRU", label: "Biệt trữ" },
  { key: "CHO_DUYET", label: "Chờ duyệt" },
  { key: "KHONG_DAT", label: "Không đạt" },
  { key: "HET_HAN", label: "Hết hạn" },
];

const BAG_TONE: Record<BagStatus, Tone> = { NGUYEN: "success", DUNG_DO: "caution", CONSUMED: "neutral", HONG: "danger", CHO_QC: "warning", KHOA: "danger" };

export function LotList() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("ALL");
  const [open, setOpen] = useState<string | null>(null);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return LOTS.filter((l) => (filter === "ALL" || l.status === filter) && (!term || `${l.code} ${materialName(l.material)} ${l.supplierLot} ${l.supplier}`.toLowerCase().includes(term)));
  }, [q, filter]);

  return (
    <PageBody>
      <PageHeader title="Danh sách lô & bao" />
      <div className="col-span-12">
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
            <div className="flex flex-wrap gap-1.5">
              {FILTERS.map((f) => (
                <Button key={f.key} size="sm" variant={filter === f.key ? "secondary" : "ghost"} className="h-8 rounded-full px-3" onClick={() => setFilter(f.key)}>
                  {f.label}
                  <span className="tabular-nums opacity-60">{f.key === "ALL" ? LOTS.length : LOTS.filter((l) => l.status === f.key).length}</span>
                </Button>
              ))}
            </div>
            <InputGroup className="w-full rounded-xl sm:w-72">
              <InputGroupInput placeholder="Tìm mã lô, nguyên liệu, NCC…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Tìm lô" />
              <InputGroupAddon><SearchIcon /></InputGroupAddon>
            </InputGroup>
          </div>
          <div className="overflow-x-auto border-t px-2 pb-3">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8 pl-4" />
                  <TableHead>Lô kho</TableHead>
                  <TableHead>Nguyên liệu · NCC</TableHead>
                  <TableHead>NSX / HSD</TableHead>
                  <TableHead className="text-right">Còn lại</TableHead>
                  <TableHead>Tem</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead className="pr-4 text-right">Cảnh báo</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 && (
                  <EmptyRow colSpan={8} title="Không tìm thấy lô phù hợp" hint="Thử bỏ bớt bộ lọc hoặc gõ lại mã lô, tên nguyên liệu." />
                )}
                {rows.map((l) => {
                  const isOpen = open === l.code;
                  const bags = isOpen ? bagsOf(l) : [];
                  return (
                    <Fragment key={l.code}>
                      <TableRow className="cursor-pointer" onClick={() => setOpen(isOpen ? null : l.code)} aria-expanded={isOpen}>
                        <TableCell className="pl-4"><ChevronRight className={cn("size-4 transition-transform", isOpen && "rotate-90")} /></TableCell>
                        <TableCell>
                          <p className="font-medium">{l.code}</p>
                          <p className="text-xs text-muted-foreground">{l.bags} bao × {formatWeight(l.spec)}</p>
                        </TableCell>
                        <TableCell>
                          <p>{materialName(l.material)}</p>
                          <p className="text-xs text-muted-foreground">{l.supplier} · {l.supplierLot}</p>
                        </TableCell>
                        <TableCell className="tabular-nums">
                          <p>{formatDate(l.mfg)}</p>
                          <p className="text-xs text-muted-foreground">{formatDate(l.exp)}</p>
                        </TableCell>
                        <TableCell className="text-right font-medium tabular-nums">{formatWeight(l.remaining)}</TableCell>
                        <TableCell><TemSwatch tem={LOT_STATUS[l.status].tem} /></TableCell>
                        <TableCell><LotStatusBadge status={l.status} /></TableCell>
                        <TableCell className="pr-4 text-right"><AlertBadge level={lotAlert(l).level} /></TableCell>
                      </TableRow>
                      {isOpen && (
                        <TableRow className="hover:bg-transparent">
                          <TableCell colSpan={8} className="bg-muted/40 p-4">
                            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                              {bags.map((b) => (
                                <li key={b.qr} className={cn("grid gap-1 rounded-lg border bg-background p-2.5", b.status === "CONSUMED" && "opacity-50")}>
                                  <span className="truncate font-mono text-xs">{b.qr}</span>
                                  <span className="flex items-center justify-between gap-2">
                                    <Pill tone={BAG_TONE[b.status]} className="px-2 text-xs">{BAG_STATUS[b.status]}</Pill>
                                    <span className="text-xs font-medium tabular-nums">{formatWeight(b.remaining)}</span>
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Panel>
      </div>
    </PageBody>
  );
}
