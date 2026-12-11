"use client";

import { useState } from "react";
import { ArrowDown, ArrowRightLeft, Boxes, FileText, Package, SearchIcon, Ship, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { PageBody, PageHeader, Panel, PanelHead, Field } from "@/components/common/page";
import { Pill } from "@/components/common/status";
import { LOTS, TRACE_FORWARD_SAMPLE, TRACE_SAMPLE, materialName } from "@/lib/mock-data";
import { formatDate, formatDateTime } from "@/lib/dates";
import { formatWeight } from "@/lib/weight";
import { cn } from "@/lib/utils";

type Dir = "nguoc" | "xuoi";
const SAMPLE_BAG = TRACE_FORWARD_SAMPLE.bagQr;
const FORWARD = TRACE_FORWARD_SAMPLE.uses;

function Node({ icon: Icon, title, sub, tone = "neutral", children }: { icon: typeof Package; title: React.ReactNode; sub?: React.ReactNode; tone?: "neutral" | "primary"; children?: React.ReactNode }) {
  return (
    <div className={cn("rounded-xl border bg-background p-3", tone === "primary" && "border-foreground")}>
      <div className="flex items-start gap-3">
        <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", tone === "primary" ? "bg-primary text-primary-foreground" : "bg-muted")}>
          <Icon className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-medium break-all">{title}</p>
          {sub && <div className="text-xs text-muted-foreground">{sub}</div>}
        </div>
      </div>
      {children}
    </div>
  );
}

export function Traceability() {
  const [dir, setDir] = useState<Dir>("nguoc");
  const [q, setQ] = useState(TRACE_SAMPLE.fgLot);
  const [searched, setSearched] = useState(TRACE_SAMPLE.fgLot);

  const switchDir = (d: Dir) => {
    setDir(d);
    const v = d === "nguoc" ? TRACE_SAMPLE.fgLot : SAMPLE_BAG;
    setQ(v);
    setSearched(v);
  };

  const found = dir === "nguoc" ? searched.trim() === TRACE_SAMPLE.fgLot : searched.trim() === SAMPLE_BAG;
  const bagLot = LOTS.find((l) => l.code === "L2611-PARA-01")!;

  return (
    <PageBody>
      <PageHeader
        title="Truy xuất nguồn gốc 2 chiều"
        wbs="5.1"
      />
      <div className="col-span-12">
        <Panel>
          <div className="flex flex-wrap items-center gap-3 p-4 sm:p-5">
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
              {([
                ["nguoc", "Ngược: TP → NL → Cảng"],
                ["xuoi", "Xuôi: Bao NL → TP"],
              ] as const).map(([k, label]) => (
                <button key={k} type="button" onClick={() => switchDir(k)} className={cn("h-9 rounded-lg px-3 text-sm font-medium", dir === k ? "bg-background shadow-sm" : "text-muted-foreground")}>
                  {label}
                </button>
              ))}
            </div>
            <form
              className="flex flex-1 gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                setSearched(q);
              }}
            >
              <InputGroup className="h-10 flex-1 rounded-xl">
                <InputGroupInput className="font-mono" value={q} onChange={(e) => setQ(e.target.value)} placeholder={dir === "nguoc" ? "Mã lô thành phẩm" : "Mã QR bao nguyên liệu"} aria-label="Mã cần truy xuất" />
                <InputGroupAddon><SearchIcon /></InputGroupAddon>
              </InputGroup>
              <Button type="submit" className="h-10 rounded-xl px-5"><ArrowRightLeft /> Truy xuất</Button>
            </form>
          </div>
        </Panel>
      </div>

      {!found ? (
        <div className="col-span-12">
          <Panel className="py-14 text-center text-sm text-muted-foreground">Không tìm thấy mã “{searched}”. Thử mã mẫu: <span className="font-mono">{dir === "nguoc" ? TRACE_SAMPLE.fgLot : SAMPLE_BAG}</span></Panel>
        </div>
      ) : dir === "nguoc" ? (
        <>
          <div className="col-span-12 xl:col-span-4">
            <Panel className="xl:sticky xl:top-22">
              <PanelHead title="Lô thành phẩm" />
              <div className="grid gap-4 px-5 pb-5 sm:px-6">
                <Node icon={Package} tone="primary" title={TRACE_SAMPLE.fgLot} sub={TRACE_SAMPLE.product} />
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Lệnh sản xuất">{TRACE_SAMPLE.order}</Field>
                  <Field label="Lô pha chế">{TRACE_SAMPLE.batch}/20</Field>
                  <Field label="Đóng gói lúc">{formatDateTime(TRACE_SAMPLE.packedAt)}</Field>
                  <Field label="Số nguyên liệu">{TRACE_SAMPLE.issues.length}</Field>
                </div>
              </div>
            </Panel>
          </div>
          <div className="col-span-12 grid gap-4 md:grid-cols-2 xl:col-span-8">
            {TRACE_SAMPLE.issues.map((i) => (
              <Panel key={i.material}>
                <div className="grid gap-2 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold">{materialName(i.material)}</p>
                    <Pill tone="info">{formatWeight(i.bags.reduce((s, b) => s + b.taken, 0))}</Pill>
                  </div>
                  {i.bags.map((b) => (
                    <Node key={b.qr} icon={Tag} title={<span className="font-mono text-xs">{b.qr}</span>} sub={`Lấy ${formatWeight(b.taken)}`} />
                  ))}
                  <ArrowDown className="mx-auto size-4 text-muted-foreground" />
                  <Node icon={Boxes} title={`Lô kho ${i.lot}`} sub={`Mã lô NCC ${i.supplierLot}`} />
                  <ArrowDown className="mx-auto size-4 text-muted-foreground" />
                  <Node icon={Ship} title={`Phiên cảng ${i.portSession}`} sub={<span className="flex items-center gap-1"><FileText className="size-3" /> Vận đơn {i.billOfLading}</span>} />
                </div>
              </Panel>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="col-span-12 xl:col-span-5">
            <Panel>
              <PanelHead title="Bao nguyên liệu" />
              <div className="grid gap-3 px-5 pb-5 sm:px-6">
                <Node icon={Tag} tone="primary" title={<span className="font-mono text-sm">{SAMPLE_BAG}</span>} sub={`${materialName(bagLot.material)} · đã dùng hết (CONSUMED)`} />
                <Node icon={Boxes} title={`Lô kho ${bagLot.code}`} sub={`HSD ${formatDate(bagLot.exp)} · NCC ${bagLot.supplier}`} />
                <Node icon={Ship} title={`Phiên cảng ${bagLot.portSession}`} sub={`Mã lô NCC ${bagLot.supplierLot}`} />
              </div>
            </Panel>
          </div>
          <div className="col-span-12 xl:col-span-7">
            <Panel>
              <PanelHead title="Đã dùng cho các lô thành phẩm" description={`${FORWARD.length} lô · tổng ${formatWeight(FORWARD.reduce((s, f) => s + f.taken, 0))}`} />
              <ul className="grid gap-3 px-5 pb-5 sm:px-6">
                {FORWARD.map((f) => (
                  <li key={f.fgLot}>
                    <Node icon={Package} title={f.fgLot} sub={`${TRACE_SAMPLE.order} · lô pha chế ${f.batch} · xuất ${formatDateTime(f.at)}`}>
                      <p className="mt-2 text-right text-sm font-semibold tabular-nums">{formatWeight(f.taken)}</p>
                    </Node>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </>
      )}
    </PageBody>
  );
}
