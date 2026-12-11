"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight, Factory, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageBody, PageHeader, Panel, PanelHead, Field } from "@/components/common/page";
import { Pill, type Tone } from "@/components/common/status";
import { LinkButton } from "@/components/common/link-button";
import { BATCH_STATUS, BATCHES_PER_ORDER, PRODUCTION_ORDERS, PRODUCT_BOMS, emptyBatches, materialName, type BatchStatus, type ProductionOrder } from "@/lib/mock-data";
import { DEMO_TODAY, formatDate } from "@/lib/dates";
import { formatWeight } from "@/lib/weight";
import { cn } from "@/lib/utils";

const BATCH_TONE: Record<BatchStatus, Tone> = { CHO_CAN: "neutral", DANG_CAN: "info", DA_CAN: "success", KHAU_PHU: "caution", DONG_GOI: "warning", HOAN_TAT: "success" };
const CELL: Record<BatchStatus, string> = {
  CHO_CAN: "bg-muted text-muted-foreground",
  DANG_CAN: "bg-info/15 text-info-ink ring-1 ring-info",
  DA_CAN: "bg-success/15 text-success-ink",
  KHAU_PHU: "bg-caution/15 text-caution-ink",
  DONG_GOI: "bg-warning/25 text-warning-ink",
  HOAN_TAT: "bg-primary text-primary-foreground",
};

/** Khối lượng thực cân mẫu, tất định theo (lô, NL) và nằm trong dung sai. */
function actualOf(batch: number, idx: number, standard: number, tol: number) {
  const offset = ((batch * 7 + idx * 13) % (2 * tol + 1)) - tol;
  return standard + Math.trunc(offset * 0.6);
}

/** Mã lệnh theo tháng kế hoạch: LSX-YYMM-NN. */
function nextOrderCode(orders: ProductionOrder[], plannedAt: string) {
  const prefix = `LSX-${plannedAt.slice(2, 4)}${plannedAt.slice(5, 7)}-`;
  const n = orders.filter((o) => o.code.startsWith(prefix)).length + 1;
  return prefix + String(n).padStart(2, "0");
}

export function ProductionOrders() {
  const [orders, setOrders] = useState(PRODUCTION_ORDERS);
  const [orderCode, setOrderCode] = useState(PRODUCTION_ORDERS[0].code);
  const order = orders.find((o) => o.code === orderCode) ?? orders[0];
  const [batchNo, setBatchNo] = useState(11);
  const [createOpen, setCreateOpen] = useState(false);
  const [productIdx, setProductIdx] = useState("0");
  const [plannedAt, setPlannedAt] = useState(DEMO_TODAY);
  const template = PRODUCT_BOMS[Number(productIdx)];

  const create = () => {
    const o: ProductionOrder = { code: nextOrderCode(orders, plannedAt), product: template.product, plannedAt, bom: template.bom, batches: emptyBatches() };
    setOrders((os) => [...os, o]);
    setOrderCode(o.code);
    setBatchNo(1);
    setCreateOpen(false);
    toast.success(`Đã tạo ${o.code}`, { description: `${BATCHES_PER_ORDER} lô pha chế × ${o.bom.length} nguyên liệu, trạng thái Chờ cân.` });
  };
  const batch = order.batches.find((b) => b.no === batchNo) ?? order.batches[0];
  const done = order.batches.filter((b) => b.status === "HOAN_TAT").length;

  return (
    <PageBody>
      <PageHeader
        title="Lệnh sản xuất & công thức BOM"
        wbs="4.1"
        actions={<Button className="rounded-xl" onClick={() => setCreateOpen(true)}><Plus /> Tạo lệnh sản xuất</Button>}
      />

      <div className="col-span-12 grid gap-4 sm:grid-cols-2 sm:gap-6">
        {orders.map((o) => {
          const d = o.batches.filter((b) => b.status === "HOAN_TAT").length;
          return (
            <button
              key={o.code}
              type="button"
              onClick={() => {
                setOrderCode(o.code);
                setBatchNo(1);
              }}
              className={cn("flex items-center gap-4 rounded-2xl border bg-background p-5 text-left transition-colors hover:bg-muted/40", o.code === orderCode && "border-foreground")}
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-muted"><Factory className="size-5" /></span>
              <span className="grid flex-1 gap-1.5">
                <span className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{o.code}</span>
                  <span className="text-xs text-muted-foreground">Kế hoạch {formatDate(o.plannedAt)}</span>
                </span>
                <span className="text-sm text-muted-foreground">{o.product}</span>
                <Progress value={(d / o.batches.length) * 100} aria-label={`${d}/${o.batches.length} lô hoàn tất`} />
                <span className="text-xs text-muted-foreground tabular-nums">{d}/{o.batches.length} lô hoàn tất</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="col-span-12 xl:col-span-5">
        <Panel className="h-full">
          <PanelHead title="Công thức BOM / 1 lô pha chế" description={order.product} />
          <div className="overflow-x-auto px-2 pb-3">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Nguyên liệu</TableHead>
                  <TableHead className="text-right">Định mức</TableHead>
                  <TableHead className="text-right">Dung sai</TableHead>
                  <TableHead className="pr-4 text-right">Khoảng cho phép</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.bom.map((b) => (
                  <TableRow key={b.material}>
                    <TableCell className="pl-4 font-medium">{materialName(b.material)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatWeight(b.standard)}</TableCell>
                    <TableCell className="text-right tabular-nums">± {formatWeight(b.tolerance)}</TableCell>
                    <TableCell className="pr-4 text-right text-xs text-muted-foreground tabular-nums">
                      {formatWeight(b.standard - b.tolerance)} – {formatWeight(b.standard + b.tolerance)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="grid grid-cols-2 gap-4 border-t px-5 py-4 sm:px-6">
            <Field label="Tổng / lô">{formatWeight(order.bom.reduce((s, b) => s + b.standard, 0))}</Field>
            <Field label={`Tổng / lệnh (${order.batches.length} lô)`}>{formatWeight(order.bom.reduce((s, b) => s + b.standard, 0) * order.batches.length)}</Field>
          </div>
        </Panel>
      </div>

      <div className="col-span-12 xl:col-span-7">
        <Panel className="h-full">
          <PanelHead title={`${order.batches.length} lô pha chế · ${order.code}`} description={`${done}/${order.batches.length} hoàn tất · chọn một lô để xem ${order.bom.length} nguyên liệu`} />
          <div className="grid gap-5 px-5 pb-5 sm:px-6">
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
              {order.batches.map((b) => (
                <button
                  key={b.no}
                  type="button"
                  onClick={() => setBatchNo(b.no)}
                  title={`Lô ${b.no}: ${BATCH_STATUS[b.status]}`}
                  className={cn("grid aspect-square place-items-center rounded-xl text-sm font-semibold tabular-nums transition-transform hover:scale-105", CELL[b.status], b.no === batch.no && "outline-2 outline-offset-2 outline-foreground")}
                >
                  {b.no}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
              {(Object.keys(BATCH_STATUS) as BatchStatus[]).map((s) => (
                <span key={s} className="flex items-center gap-1.5"><span className={cn("size-2.5 rounded-sm", CELL[s])} />{BATCH_STATUS[s]}</span>
              ))}
            </div>

            <div className="rounded-xl border">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
                <p className="font-medium">Lô pha chế {batch.no} <span className="text-muted-foreground">· {batch.weighed}/{order.bom.length} nguyên liệu đã cân</span></p>
                <Pill tone={BATCH_TONE[batch.status]}>{BATCH_STATUS[batch.status]}</Pill>
              </div>
              <ul className="divide-y">
                {order.bom.map((line, idx) => {
                  const weighed = idx < batch.weighed;
                  const actual = actualOf(batch.no, idx, line.standard, line.tolerance);
                  return (
                    <li key={line.material} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                      <span>
                        <span className="font-medium">{materialName(line.material)}</span>
                        <span className="block text-xs text-muted-foreground">Định mức {formatWeight(line.standard)} ± {formatWeight(line.tolerance)}</span>
                      </span>
                      {weighed ? (
                        <span className="text-right">
                          <span className="font-medium tabular-nums">{formatWeight(actual)}</span>
                          <span className="block text-xs text-success-ink tabular-nums">{actual - line.standard >= 0 ? "+" : ""}{actual - line.standard} g · trong dung sai</span>
                        </span>
                      ) : (
                        <Pill>Chưa cân</Pill>
                      )}
                    </li>
                  );
                })}
              </ul>
              {batch.status === "DANG_CAN" || batch.status === "CHO_CAN" ? (
                <div className="flex justify-end border-t px-4 py-3">
                  <LinkButton href="/san-xuat/can" className="rounded-lg">Mở màn cân <ArrowRight /></LinkButton>
                </div>
              ) : batch.fgLot ? (
                <p className="border-t px-4 py-3 text-xs text-muted-foreground">Lô thành phẩm: <span className="font-mono text-foreground">{batch.fgLot}</span></p>
              ) : null}
            </div>
          </div>
        </Panel>
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Tạo lệnh sản xuất</DialogTitle>
            <DialogDescription>Hệ thống tự sinh {BATCHES_PER_ORDER} lô pha chế theo công thức BOM của sản phẩm.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-1.5">
              <Label>Sản phẩm*</Label>
              <Select value={productIdx} onValueChange={(v) => setProductIdx(String(v))}>
                <SelectTrigger className="h-10 w-full rounded-lg"><SelectValue>{template.product}</SelectValue></SelectTrigger>
                <SelectContent>
                  {PRODUCT_BOMS.map((p, i) => <SelectItem key={p.product} value={String(i)}>{p.product}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="planned">Ngày kế hoạch*</Label>
                <Input id="planned" type="date" className="h-10" value={plannedAt} onChange={(e) => setPlannedAt(e.target.value)} />
              </div>
              <div className="grid gap-1.5">
                <Label>Mã lệnh</Label>
                <p className="flex h-10 items-center font-mono text-sm">{plannedAt ? nextOrderCode(orders, plannedAt) : "—"}</p>
              </div>
            </div>
            <ul className="divide-y rounded-xl border text-sm">
              {template.bom.map((b) => (
                <li key={b.material} className="flex justify-between gap-3 px-3 py-2">
                  <span>{materialName(b.material)}</span>
                  <span className="text-muted-foreground tabular-nums">{formatWeight(b.standard)} ± {formatWeight(b.tolerance)}</span>
                </li>
              ))}
            </ul>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Hủy</Button>
            <Button disabled={!plannedAt} onClick={create}>Tạo lệnh ({BATCHES_PER_ORDER} lô)</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageBody>
  );
}
