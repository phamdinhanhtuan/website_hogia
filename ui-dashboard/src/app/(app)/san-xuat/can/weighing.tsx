"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ArrowRight, Check, CircleAlert, Delete, Database, PackageX, RotateCcw, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageBody, PageHeader, Panel, PanelHead } from "@/components/common/page";
import { ActionBar } from "@/components/common/action-bar";
import { Pill } from "@/components/common/status";
import { BAG_STATUS, PRODUCTION_ORDERS, materialName } from "@/lib/mock-data";
import { suggestFefo } from "@/lib/fefo";
import { formatWeight, parseToGrams, splitWeight, type Grams } from "@/lib/weight";
import { cn } from "@/lib/utils";

const ORDER = PRODUCTION_ORDERS[0];
const BATCH_NO = 12;
const LINE = ORDER.bom[0]; // Paracetamol 19 kg ± 50 g
const MIN = LINE.standard - LINE.tolerance;
const MAX = LINE.standard + LINE.tolerance;

/** Hàng đợi bao lấy từ cùng thuật toán FEFO 3 tầng với màn Xuất kho (BR-FEFO-01/02). */
const { candidates: QUEUE, skipped: SKIPPED } = suggestFefo(LINE.material);
const DAMAGED_SEQ = SKIPPED.filter((s) => s.status === "HONG").map((s) => s.seq);

type Leg = { qr: string; before: Grams; taken: Grams };

const KEYS = ["7", "8", "9", "4", "5", "6", "1", "2", "3", ",", "0", "⌫"];

export function Weighing() {
  const [legs, setLegs] = useState<Leg[]>([]);
  const [scanned, setScanned] = useState(false);
  const [entry, setEntry] = useState("");
  const [unit, setUnit] = useState<"kg" | "g">("kg");
  const [committed, setCommitted] = useState(false);

  const taken = legs.reduce((s, l) => s + l.taken, 0);
  const need = Math.max(0, LINE.standard - taken);
  const bag = QUEUE[legs.length];
  const entryG = entry ? parseToGrams(entry, unit) : null;
  const projected = taken + (entryG ?? 0);
  const inRange = projected >= MIN && projected <= MAX;
  const bagShort = bag ? bag.remaining < need : false;

  const error = useMemo(() => {
    if (!entry) return "";
    if (entryG === null) return unit === "g" ? "Gram là số nguyên, không có phần lẻ." : "Tối đa 3 chữ số thập phân (1 g).";
    if (bag && entryG > bag.remaining) return `Bao chỉ còn ${formatWeight(bag.remaining)}.`;
    if (projected > MAX) return `Vượt dung sai: tối đa ${formatWeight(MAX)}.`;
    return "";
  }, [entry, entryG, unit, bag, projected]);

  const press = (k: string) => {
    if (committed) return;
    if (k === "⌫") return setEntry((e) => e.slice(0, -1));
    if (k === ",") {
      if (unit === "g" || entry.includes(",")) return;
      return setEntry((e) => (e || "0") + ",");
    }
    setEntry((e) => (e.length >= 8 ? e : e === "0" ? k : e + k));
  };

  const takeAll = () => {
    if (!bag) return;
    setLegs((ls) => [...ls, { qr: bag.qr, before: bag.remaining, taken: bag.remaining }]);
    setScanned(false);
    setEntry("");
    toast.info(`Đã lấy hết ${formatWeight(bag.remaining)}, bao này đã dùng hết`, { description: "Quét bao kế tiếp để cân bù." });
  };

  const confirmLeg = () => {
    if (!bag || entryG === null || error) return;
    setLegs((ls) => [...ls, { qr: bag.qr, before: bag.remaining, taken: entryG }]);
    setScanned(false);
    setEntry("");
  };

  const commit = () => {
    setCommitted(true);
    toast.success("Đã ghi nhận lượt cân", { description: `${legs.length} bao, tổng ${formatWeight(taken)}. Các bao được ghi cùng lúc nên không lệch số.` });
  };

  const reset = () => {
    setLegs([]);
    setScanned(false);
    setEntry("");
    setCommitted(false);
  };

  const done = taken >= MIN && taken <= MAX;
  const big = splitWeight(entryG ?? 0);
  // Thước hiển thị quanh định mức: [định mức − 10×dung sai, định mức + 4×dung sai]
  const lo = LINE.standard - 10 * LINE.tolerance;
  const hi = LINE.standard + 4 * LINE.tolerance;
  const pct = (v: number) => `${Math.min(100, Math.max(0, ((v - lo) / (hi - lo)) * 100))}%`;

  return (
    <PageBody>
      <PageHeader
        title="Cân bóc tách lẻ"
        actions={<Pill tone="info">{ORDER.code} · Lô pha chế {BATCH_NO}</Pill>}
      />

      {/* Danh sách 4 NL của lô */}
      <div className="col-span-12 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {ORDER.bom.map((b, i) => (
          <div key={b.material} className={cn("rounded-2xl border bg-background p-4", i === 0 && "border-foreground ring-1 ring-foreground")}>
            <p className="text-xs text-muted-foreground">Nguyên liệu {i + 1}/4</p>
            <p className="font-semibold">{materialName(b.material)}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{formatWeight(b.standard)}</p>
            <p className="text-xs text-muted-foreground">± {formatWeight(b.tolerance)}</p>
          </div>
        ))}
      </div>

      {/* Cột trái: bao hiện tại + kết quả */}
      <div className="col-span-12 grid content-start gap-4 sm:gap-6 lg:col-span-7">
        <Panel>
          <PanelHead title="Paracetamol · cần 19 kg" description={`Khoảng cho phép ${formatWeight(MIN)} – ${formatWeight(MAX)}`} action={done ? <Pill tone="success">Đủ định mức</Pill> : <Pill tone="warning">Còn thiếu {formatWeight(need)}</Pill>} />
          <div className="grid gap-5 px-5 pb-6 sm:px-6">
            {/* Thước dung sai */}
            <div className="grid gap-2">
              <div className="relative h-4 rounded-full bg-muted">
                <span className="absolute inset-y-0 rounded-full bg-success/30" style={{ left: pct(MIN), right: `calc(100% - ${pct(MAX)})` }} />
                <span className="absolute top-1/2 h-6 w-1 -translate-y-1/2 rounded-full bg-foreground transition-all" style={{ left: pct(projected) }} />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
                <span>Đã lấy {formatWeight(taken)}</span>
                <span className={cn(inRange ? "text-success-ink" : "")}>Dự kiến {formatWeight(projected)}</span>
              </div>
            </div>

            {/* Các lượt cân */}
            <ol className="grid gap-2">
              {legs.map((l, i) => {
                const left = l.before - l.taken;
                return (
                  <li key={l.qr} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3">
                    <span>
                      <span className="text-xs text-muted-foreground">Lượt {i + 1}</span>
                      <span className="block font-mono text-sm">{l.qr}</span>
                    </span>
                    <span className="flex items-center gap-3">
                      <span className="text-lg font-semibold tabular-nums">{formatWeight(l.taken)}</span>
                      {left === 0 ? <Pill tone="neutral">{BAG_STATUS.CONSUMED}</Pill> : <Pill tone="caution">Còn {formatWeight(left)}</Pill>}
                    </span>
                  </li>
                );
              })}
            </ol>

            {!committed && !done && bag && (
              <div className="grid gap-3 rounded-xl bg-muted/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Bao theo FEFO · {bag.tier === 1 ? "bao dùng dở" : "HSD gần nhất, STT nhỏ nhất"}
                      {bag.tier !== 1 && DAMAGED_SEQ.length > 0 && ` · đã bỏ qua bao ${DAMAGED_SEQ.join(", ")} hỏng`}
                    </p>
                    <p className="font-mono font-semibold">{bag.qr}</p>
                    <p className="text-xs text-muted-foreground">Còn {formatWeight(bag.remaining)}</p>
                  </div>
                  {!scanned ? (
                    <Pill tone="info"><ScanLine className="size-3" /> Chưa quét bao</Pill>
                  ) : (
                    <Pill tone="success"><Check className="size-3" /> Đã quét đúng bao</Pill>
                  )}
                </div>
                {scanned && bagShort && (
                  <div className="rounded-xl border border-caution/50 bg-caution/10 p-3">
                    <p className="flex items-start gap-2 text-sm">
                      <PackageX className="mt-0.5 size-4 shrink-0 text-caution-ink" />
                      Bao không đủ định mức ({formatWeight(bag.remaining)} &lt; {formatWeight(need)}). Lấy hết phần còn lại rồi cân bù từ bao kế tiếp.
                    </p>
                  </div>
                )}
              </div>
            )}

            {committed && (
              <div className="rounded-xl border border-success/50 bg-success/8 p-4">
                <p className="flex items-center gap-2 font-medium text-success-ink"><Check className="size-4" /> Đã lưu Paracetamol {formatWeight(taken)} cho lô {BATCH_NO}</p>
              </div>
            )}
          </div>
        </Panel>
      </div>

      {/* Cột phải: bàn phím số */}
      <div className="col-span-12 lg:col-span-5">
        <Panel className={cn(!scanned || bagShort || committed ? "opacity-50" : "")}>
          <PanelHead title="Nhập số cân" description={!scanned ? "Quét bao trước khi nhập" : "Gõ số hiển thị trên cân"} />
          <div className="grid gap-4 px-5 pb-6 sm:px-6">
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
              {(["kg", "g"] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  disabled={!scanned || bagShort || committed}
                  onClick={() => {
                    setUnit(u);
                    setEntry("");
                  }}
                  className={cn("h-11 rounded-lg text-base font-semibold", unit === u ? "bg-background shadow-sm" : "text-muted-foreground")}
                >
                  {u === "kg" ? "Kilogram (kg)" : "Gram (g)"}
                </button>
              ))}
            </div>
            <div className={cn("rounded-2xl border-2 px-5 py-4 text-right", error ? "border-danger" : inRange && entry ? "border-success" : "border-border")}>
              <p className="text-xs text-muted-foreground">Đang gõ: {entry || "0"} {unit}</p>
              <p className="text-5xl font-semibold tabular-nums">
                {entryG !== null ? big.value : "—"}
                <span className="ml-2 text-2xl text-muted-foreground">{entryG !== null ? big.unit : ""}</span>
              </p>
              <p className={cn("mt-1 min-h-4 text-xs", error ? "text-danger-ink" : "text-muted-foreground")}>
                {error ? <span className="inline-flex items-center gap-1"><CircleAlert className="size-3.5" />{error}</span> : entryG !== null ? `Lưu: ${entryG.toLocaleString("vi-VN")} gram (số nguyên)` : ""}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {KEYS.map((k) => (
                <Button
                  key={k}
                  type="button"
                  variant="secondary"
                  className="h-16 text-2xl font-semibold"
                  disabled={!scanned || bagShort || committed || (k === "," && unit === "g")}
                  onClick={() => press(k)}
                  aria-label={k === "⌫" ? "Xóa" : k}
                >
                  {k === "⌫" ? <Delete className="size-6" /> : k}
                </Button>
              ))}
            </div>
            {scanned && !bagShort && !entry && (
              <Button
                variant="ghost"
                onClick={() => {
                  // Chuyển gram → chuỗi kg bằng phép chia nguyên, không qua số thực
                  const rest = need % 1000;
                  setUnit("kg");
                  setEntry(rest === 0 ? String(need / 1000) : `${Math.trunc(need / 1000)},${String(rest).padStart(3, "0").replace(/0+$/, "")}`);
                }}
              >Gợi ý: nhập {formatWeight(need)} cần bù</Button>
            )}
          </div>
        </Panel>
      </div>

      {/* Thanh hành động (05-screens-tablet T8, 04-button-placement §1.6): Hủy trái; 1 nút chính cực phải đổi theo bước */}
      <ActionBar
        back={
          (legs.length > 0 || scanned || committed) && (
            <Button variant="ghost" onClick={reset}>
              <RotateCcw /> {committed ? "Làm lại" : "Hủy"}
            </Button>
          )
        }
        note={
          committed
            ? `Đã lưu ${formatWeight(taken)} cho lô ${BATCH_NO}.`
            : done
              ? `Đủ định mức sau ${legs.length} bao. Ghi nhận để lưu tất cả cùng lúc.`
              : !bag
                ? "Không còn bao hợp lệ để cân."
                : !scanned
                  ? `Quét mã QR trên bao ${bag.qr}.`
                  : bagShort
                    ? "Bao không đủ định mức: lấy hết rồi cân bù từ bao kế tiếp."
                    : error || (!entry ? "Gõ số hiển thị trên cân." : !inRange ? `Tổng phải trong khoảng ${formatWeight(MIN)} – ${formatWeight(MAX)}.` : "Khối lượng trong dung sai.")
        }
        primary={
          committed ? undefined : done ? (
            <Button size="lg" variant="confirm" onClick={commit}>
              <Database /> Ghi nhận ({legs.length} bao)
            </Button>
          ) : !bag ? undefined : !scanned ? (
            <Button size="lg" onClick={() => setScanned(true)}>
              <ScanLine /> Quét QR bao
            </Button>
          ) : bagShort ? (
            <Button size="lg" onClick={takeAll}>
              Lấy hết {formatWeight(bag.remaining)} <ArrowRight />
            </Button>
          ) : (
            <Button size="lg" variant="confirm" disabled={!entry || !!error || entryG === null || !inRange} onClick={confirmLeg}>
              <Check /> Xác nhận khối lượng
            </Button>
          )
        }
      />
    </PageBody>
  );
}
