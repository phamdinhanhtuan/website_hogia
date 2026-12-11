"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight, Link2, PackageCheck, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageBody, PageHeader, Panel } from "@/components/common/page";
import { Pill } from "@/components/common/status";
import { LinkButton } from "@/components/common/link-button";
import { BATCH_STATUS, PRODUCTION_ORDERS, TRACE_SAMPLE, materialName, type Batch, type BatchStatus } from "@/lib/mock-data";
import { formatWeight } from "@/lib/weight";

const ORDER = PRODUCTION_ORDERS[0];
const COLUMNS: { status: BatchStatus; next?: BatchStatus; action?: string }[] = [
  { status: "DA_CAN", next: "KHAU_PHU", action: "Chuyển Khâu phụ" },
  { status: "KHAU_PHU", next: "DONG_GOI", action: "Xong khâu phụ → Đóng gói" },
  { status: "DONG_GOI", next: "HOAN_TAT", action: "Hoàn tất & cấp mã lô TP" },
  { status: "HOAN_TAT" },
];

const fgCode = (no: number) => `TP-PARA500-2612${String(no).padStart(2, "0")}`;

export function Packaging() {
  const [batches, setBatches] = useState<Batch[]>(ORDER.batches.filter((b) => b.status !== "CHO_CAN" && b.status !== "DANG_CAN"));
  const [finishing, setFinishing] = useState<Batch | null>(null);

  const move = (b: Batch, next: BatchStatus) => {
    if (next === "HOAN_TAT") {
      setFinishing(b);
      return;
    }
    setBatches((bs) => bs.map((x) => (x.no === b.no ? { ...x, status: next } : x)));
    toast.success(`Lô pha chế ${b.no} → ${BATCH_STATUS[next]}`);
  };

  const finish = () => {
    if (!finishing) return;
    const code = fgCode(finishing.no);
    setBatches((bs) => bs.map((x) => (x.no === finishing.no ? { ...x, status: "HOAN_TAT", fgLot: code } : x)));
    setFinishing(null);
    toast.success(`Đã cấp mã lô thành phẩm ${code}`, { description: "Liên kết với toàn bộ bao nguyên liệu đã xuất." });
  };

  return (
    <PageBody>
      <PageHeader
        title="Khâu phụ & Đóng gói thành phẩm"
        wbs="4.4"
        actions={<Pill tone="info">{ORDER.code} · {ORDER.product}</Pill>}
      />
      <div className="col-span-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((col) => {
          const items = batches.filter((b) => b.status === col.status);
          return (
            <Panel key={col.status} className="bg-muted/40">
              <div className="flex items-center justify-between px-4 pt-4 pb-3">
                <p className="font-semibold">{BATCH_STATUS[col.status]}</p>
                <span className="grid size-6 place-items-center rounded-full bg-background text-xs font-semibold tabular-nums ring-1 ring-border">{items.length}</span>
              </div>
              <ul className="grid content-start gap-2 px-3 pb-3">
                {items.length === 0 && <li className="rounded-xl border border-dashed py-6 text-center text-xs text-muted-foreground">Trống</li>}
                {items.map((b) => (
                  <li key={b.no} className="grid gap-3 rounded-xl border bg-background p-3 animate-in fade-in">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Lô pha chế {b.no}</span>
                      <span className="text-xs text-muted-foreground">4/4 NL</span>
                    </div>
                    {b.fgLot && (
                      <p className="flex items-center gap-1.5 rounded-lg bg-muted px-2 py-1.5 font-mono text-xs"><Tag className="size-3.5" />{b.fgLot}</p>
                    )}
                    {col.next && col.action ? (
                      <Button size="lg" variant={col.next === "HOAN_TAT" ? "default" : "outline"} className="h-11 rounded-lg" onClick={() => move(b, col.next!)}>
                        {col.action} <ArrowRight />
                      </Button>
                    ) : (
                      <LinkButton href="/truy-xuat" variant="ghost" size="sm" className="justify-start rounded-lg"><Link2 /> Truy xuất nguồn gốc</LinkButton>
                    )}
                  </li>
                ))}
              </ul>
            </Panel>
          );
        })}
      </div>

      <Dialog open={!!finishing} onOpenChange={(o) => !o && setFinishing(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Cấp mã lô thành phẩm — lô pha chế {finishing?.no}</DialogTitle>
            <DialogDescription>Mã lô TP được liên kết với từng bao nguyên liệu đã xuất cho lô pha chế này.</DialogDescription>
          </DialogHeader>
          <div className="grid place-items-center gap-1 rounded-xl bg-muted/60 p-4">
            <PackageCheck className="size-6" />
            <p className="font-mono text-lg font-semibold">{finishing && fgCode(finishing.no)}</p>
            <p className="text-xs text-muted-foreground">{ORDER.product}</p>
          </div>
          <ul className="grid gap-2">
            {TRACE_SAMPLE.issues.map((i) => (
              <li key={i.material} className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm">
                <span>
                  {materialName(i.material)}
                  <span className="block text-xs text-muted-foreground">Lô {i.lot} · {i.bags.length} bao</span>
                </span>
                <span className="font-medium tabular-nums">{formatWeight(i.bags.reduce((s, b) => s + b.taken, 0))}</span>
              </li>
            ))}
          </ul>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFinishing(null)}>Hủy</Button>
            <Button onClick={finish}><PackageCheck /> Hoàn tất đóng gói</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageBody>
  );
}
