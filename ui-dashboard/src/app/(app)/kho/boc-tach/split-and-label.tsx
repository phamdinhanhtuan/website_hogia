"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Boxes, Printer, QrCode, Split } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageBody, PageHeader, Panel, PanelHead, Field } from "@/components/common/page";
import { Pill } from "@/components/common/status";
import { ActionBar } from "@/components/common/action-bar";
import { BagLabel } from "@/components/common/bag-label";
import { SPLIT_QUEUE, bagQr, materialName } from "@/lib/mock-data";
import { formatDate } from "@/lib/dates";
import { formatWeight } from "@/lib/weight";
import { cn } from "@/lib/utils";

const PRINTERS = [
  { value: "browser", label: "In từ trình duyệt (tem 50×30 mm)" },
  { value: "zebra", label: "Máy in Zebra ZD421 (kho A)" },
  { value: "tsc", label: "Máy in TSC TE244 (kho B)" },
  { value: "xprinter", label: "Máy in Xprinter XP-420B" },
];

export function SplitAndLabel() {
  const [lotCode, setLotCode] = useState(SPLIT_QUEUE[0].code);
  const [splitDone, setSplitDone] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [printer, setPrinter] = useState(PRINTERS[0].value);
  const lot = SPLIT_QUEUE.find((l) => l.code === lotCode)!;
  const split = !!splitDone[lotCode];

  const bags = useMemo(
    () => Array.from({ length: lot.bags }, (_, i) => ({ seq: i + 1, qr: bagQr(lot.code, i + 1, lot.bags) })),
    [lot],
  );

  const doSplit = () => {
    setSplitDone((d) => ({ ...d, [lotCode]: true }));
    setSelected(new Set(bags.map((b) => b.seq)));
    toast.success(`Đã sinh ${lot.bags} bản ghi bao lẻ & mã QR`, { description: `${bagQr(lot.code, 1, lot.bags)} … ${bagQr(lot.code, lot.bags, lot.bags)}` });
  };

  const toggle = (seq: number) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(seq)) n.delete(seq);
      else n.add(seq);
      return n;
    });

  const print = () => {
    if (printer === "browser") {
      window.print();
    } else {
      toast.success(`Đã gửi ${selected.size} tem tới ${PRINTERS.find((p) => p.value === printer)?.label}`, { description: "Máy in nhận lệnh in tem hàng loạt." });
    }
  };

  const printable = bags.filter((b) => selected.has(b.seq));

  return (
    <PageBody>
      <PageHeader
        title="Bóc tách lô & in tem QR"
      />

      <div className="col-span-12 grid content-start gap-4 sm:gap-6 xl:col-span-4">
        <Panel>
          <PanelHead title="Lô chờ bóc tách" description="Đã xác nhận nhập kho lớp 2" />
          <ul className="grid gap-2 px-3 pb-4">
            {SPLIT_QUEUE.map((l) => (
              <li key={l.code}>
                <button
                  type="button"
                  onClick={() => {
                    setLotCode(l.code);
                    setSelected(new Set());
                  }}
                  className={cn("flex w-full items-center gap-3 rounded-xl border p-3 text-left hover:bg-muted/60", l.code === lotCode && "border-foreground bg-muted/60")}
                >
                  <span className="grid size-10 place-items-center rounded-full bg-muted"><Boxes className="size-4" /></span>
                  <span className="grid flex-1 gap-0.5">
                    <span className="font-medium">{l.code}</span>
                    <span className="text-xs text-muted-foreground">{materialName(l.material)} · {l.bags} bao</span>
                  </span>
                  {splitDone[l.code] ? <Pill tone="success">Đã tách</Pill> : <Pill tone="info">Chờ tách</Pill>}
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel>
          <PanelHead title="Thông tin lô" />
          <div className="grid grid-cols-2 gap-4 px-5 pb-5 sm:px-6">
            <Field label="Nguyên liệu">{materialName(lot.material)}</Field>
            <Field label="Số bao">{lot.bags}</Field>
            <Field label="Quy cách">{formatWeight(lot.spec)}/bao</Field>
            <Field label="Tổng">{formatWeight(lot.spec * lot.bags)}</Field>
            <Field label="HSD">{formatDate(lot.exp)}</Field>
            <Field label="Phiên cảng">{lot.source}</Field>
          </div>
        </Panel>
      </div>

      <div className="col-span-12 xl:col-span-8">
        <Panel>
          <PanelHead
            title="Tem nhiệt 50×30mm"
            description={split ? `${selected.size}/${lot.bags} tem được chọn` : "Bóc tách lô để sinh mã QR cho từng bao"}
            action={
              split && (
                <div className="flex flex-wrap items-center gap-2">
                  <Label className="text-muted-foreground">Máy in</Label>
                  <Select value={printer} onValueChange={(v) => setPrinter(String(v))}>
                    <SelectTrigger className="h-9 min-w-64 rounded-xl">
                      <SelectValue>{PRINTERS.find((p) => p.value === printer)?.label}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {PRINTERS.map((p) => (
                        <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )
            }
          />
          {!split ? (
            <div className="mx-5 mb-6 grid place-items-center gap-2 rounded-xl border border-dashed py-16 text-center sm:mx-6">
              <QrCode className="size-7 text-muted-foreground" />
              <p className="text-sm font-medium">Chưa sinh mã QR</p>
              <p className="text-xs text-muted-foreground">Ví dụ mã: {bagQr(lot.code, 1, lot.bags)}</p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 border-y bg-muted/40 px-5 py-2.5 sm:px-6">
                <Checkbox
                  id="all"
                  checked={selected.size === lot.bags}
                  indeterminate={selected.size > 0 && selected.size < lot.bags}
                  onCheckedChange={(c) => setSelected(c ? new Set(bags.map((b) => b.seq)) : new Set())}
                />
                <Label htmlFor="all" className="font-normal">Chọn tất cả</Label>
              </div>
              <ul className="grid max-h-[640px] grid-cols-1 gap-3 overflow-y-auto p-5 sm:grid-cols-2 sm:p-6 2xl:grid-cols-3">
                {bags.map((b) => (
                  <li key={b.seq} className="relative">
                    <label className={cn("block cursor-pointer rounded-xl p-1 ring-2 ring-transparent", selected.has(b.seq) && "ring-foreground")}>
                      <BagLabel qr={b.qr} material={materialName(lot.material)} spec={lot.spec} lot={lot.code} exp={lot.exp} />
                      <Checkbox className="absolute top-3 right-3 bg-background" checked={selected.has(b.seq)} onCheckedChange={() => toggle(b.seq)} aria-label={`Chọn tem bao ${b.seq}`} />
                    </label>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Panel>
      </div>

      {/* Thanh hành động (05-screens-tablet T3): 1 nút Primary cực phải, đổi theo bước */}
      <ActionBar
        note={!split ? `Bóc tách lô ${lot.code} để sinh mã QR cho từng bao.` : selected.size ? `${selected.size}/${lot.bags} tem được chọn để in.` : "Chọn ít nhất 1 tem để in."}
        primary={
          !split ? (
            <Button size="lg" onClick={doSplit}>
              <Split /> Bóc tách thành {lot.bags} bao lẻ
            </Button>
          ) : (
            <Button size="lg" disabled={!selected.size} onClick={print}>
              <Printer /> In tem ({selected.size})
            </Button>
          )
        }
      />

      {/* Vùng in: chỉ hiện khi window.print() — mỗi tem 1 trang 50×30mm */}
      <div className="print-area hidden print:block">
        {printable.map((b) => (
          <BagLabel key={b.seq} qr={b.qr} material={materialName(lot.material)} spec={lot.spec} lot={lot.code} exp={lot.exp} className="rounded-none border-0" />
        ))}
      </div>
    </PageBody>
  );
}
