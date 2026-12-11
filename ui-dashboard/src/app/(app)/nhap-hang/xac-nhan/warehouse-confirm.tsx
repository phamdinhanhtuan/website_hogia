"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, ClipboardX, FileImage, PackageCheck, Ship } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageBody, PageHeader, Panel, PanelHead, Field } from "@/components/common/page";
import { Pill } from "@/components/common/status";
import { Stepper } from "@/components/common/stepper";
import { ActionBar } from "@/components/common/action-bar";
import { PhotoCaptureGroup, type CapturedPhoto } from "@/components/common/photo-capture";
import { PORT_SESSIONS, PORT_STATUS, materialName, type PortSession } from "@/lib/mock-data";
import { formatDate, formatDateTime } from "@/lib/dates";
import { formatWeight } from "@/lib/weight";
import { cn } from "@/lib/utils";

const DISCREPANCY_TYPES = ["Thiếu bao", "Thừa bao", "Bao rách / hỏng", "Sai mã lô / nhãn"];

export function WarehouseConfirm() {
  const [sessions, setSessions] = useState<PortSession[]>(PORT_SESSIONS);
  const waiting = sessions.filter((s) => s.status === "CHOT_LOP_1");
  const done = sessions.filter((s) => s.status !== "CHOT_LOP_1" && s.status !== "NHAP");
  const [selectedId, setSelectedId] = useState(waiting[0]?.id ?? "");
  const selected = sessions.find((s) => s.id === selectedId);
  const [counted, setCounted] = useState(selected?.declaredBags ?? 0);
  const [labelOk, setLabelOk] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);
  const [kind, setKind] = useState(DISCREPANCY_TYPES[0]);
  const [note, setNote] = useState("");
  const [evidence, setEvidence] = useState<CapturedPhoto[]>([]);

  const select = (s: PortSession) => {
    setSelectedId(s.id);
    setCounted(s.declaredBags);
    setLabelOk(true);
  };

  const finish = (status: PortSession["status"]) => {
    if (!selected) return;
    setSessions((ss) => ss.map((s) => (s.id === selected.id ? { ...s, status, countedBags: counted } : s)));
    const nextWaiting = waiting.filter((s) => s.id !== selected.id);
    if (nextWaiting[0]) select(nextWaiting[0]);
    else setSelectedId("");
  };

  const matches = selected ? counted === selected.declaredBags && labelOk : false;
  const diff = selected ? counted - selected.declaredBags : 0;

  return (
    <PageBody>
      <PageHeader
        title="Xác nhận nhập kho lớp 2"
      />

      <div className="col-span-12 grid content-start gap-4 sm:gap-6 lg:col-span-4">
        <Panel>
          <PanelHead title="Chờ kiểm đếm" description={`${waiting.length} phiên đã chốt lớp 1`} />
          <ul className="grid gap-2 px-3 pb-4">
            {waiting.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted-foreground">Không còn phiên chờ.</li>}
            {waiting.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => select(s)}
                  className={cn("flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors hover:bg-muted/60", s.id === selectedId && "border-foreground bg-muted/60")}
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-info/12 text-info-ink"><Ship className="size-4" /></span>
                  <span className="grid min-w-0 gap-0.5">
                    <span className="font-medium">{s.id}</span>
                    <span className="truncate text-xs text-muted-foreground">{materialName(s.material)} · {s.declaredBags} bao × {formatWeight(s.spec)}</span>
                    <span className="text-xs text-muted-foreground">Chốt {s.lockedAt && formatDateTime(s.lockedAt)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel>
          <PanelHead title="Đã xử lý" />
          <ul className="grid gap-3 px-5 pb-5 sm:px-6">
            {done.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-2 text-sm">
                <span>
                  <span className="font-medium">{s.id}</span>
                  <span className="block text-xs text-muted-foreground">{s.countedBags}/{s.declaredBags} bao</span>
                </span>
                <Pill tone={s.status === "SAI_LECH" ? "danger" : "success"}>{PORT_STATUS[s.status]}</Pill>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="col-span-12 lg:col-span-8">
        {!selected ? (
          <Panel className="grid place-items-center gap-2 py-20 text-center">
            <PackageCheck className="size-7 text-muted-foreground" />
            <p className="font-medium">Đã xử lý hết phiên chờ</p>
          </Panel>
        ) : (
          <Panel>
            <PanelHead
              title={`Phiên ${selected.id}`}
              description={`Vận đơn ${selected.billOfLading} · ${selected.supplier}`}
              action={<Pill tone="info">Lớp 1 đã khóa</Pill>}
            />
            <div className="grid gap-6 px-5 pb-6 sm:px-6">
              <div className="grid grid-cols-2 gap-4 rounded-xl bg-muted/60 p-4 sm:grid-cols-3">
                <Field label="Nguyên liệu">{materialName(selected.material)}</Field>
                <Field label="Mã lô NCC">{selected.supplierLot}</Field>
                <Field label="Quy cách">{formatWeight(selected.spec)}/bao</Field>
                <Field label="NSX">{formatDate(selected.mfg)}</Field>
                <Field label="HSD">{formatDate(selected.exp)}</Field>
                <Field label="Ảnh cảng">
                  <span className="inline-flex items-center gap-1"><FileImage className="size-3.5" /> {selected.photos} ảnh</span>
                </Field>
              </div>

              <div className="grid gap-5 min-[900px]:grid-cols-2">
                <div className="grid gap-2">
                  <Label>Số bao khai tại cảng</Label>
                  <p className="text-4xl font-semibold tabular-nums">{selected.declaredBags}</p>
                  <p className="text-xs text-muted-foreground">Tổng {formatWeight(selected.declaredBags * selected.spec)}</p>
                </div>
                <div className="grid gap-2">
                  <Label>Số bao đếm thực tế tại kho</Label>
                  <Stepper value={counted} onChange={setCounted} label="số bao thực tế" />
                  <p className={cn("text-xs", diff === 0 ? "text-success-ink" : "text-danger-ink")}>
                    {diff === 0 ? "Khớp số bao" : diff < 0 ? `Thiếu ${-diff} bao` : `Thừa ${diff} bao`}
                  </p>
                </div>
              </div>

              <div className="grid gap-2">
                <Label>Nhãn bao & tình trạng</Label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { ok: true, text: "Nhãn khớp, bao nguyên vẹn" },
                    { ok: false, text: "Có bao rách / sai nhãn" },
                  ].map((o) => (
                    <button
                      key={String(o.ok)}
                      type="button"
                      onClick={() => setLabelOk(o.ok)}
                      className={cn("min-h-14 rounded-xl border px-4 text-left text-sm font-medium", labelOk === o.ok && (o.ok ? "border-success bg-success/10" : "border-danger bg-danger/10"))}
                    >
                      {o.text}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Panel>
        )}
      </div>

      {/* Thanh hành động (05-screens-tablet T2): Lập biên bản (D) cách ≥24px, Xác nhận nhập kho (C) cực phải */}
      {selected && (
        <ActionBar
          note={matches ? "Số bao và nhãn khớp, có thể nhập kho." : "Số bao hoặc nhãn chưa khớp: lập biên bản sai lệch thay vì nhập kho."}
          risk={
            <Button variant="danger" onClick={() => setReportOpen(true)}>
              <ClipboardX /> Lập biên bản sai lệch
            </Button>
          }
          primary={
            <Button
              size="lg"
              variant="confirm"
              disabled={!matches}
              onClick={() => {
                const lot = `L2612-${selected.material}-0${Math.floor(Math.random() * 7) + 3}`;
                finish("XAC_NHAN_LOP_2");
                toast.success(`Đã xác nhận lớp 2, tạo lô kho ${lot}`, { description: "Lô chuyển sang bước Bóc tách & in tem QR." });
              }}
            >
              <CheckCircle2 /> Xác nhận nhập kho
            </Button>
          }
        />
      )}

      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Biên bản sai lệch phiên {selected?.id}</DialogTitle>
            <DialogDescription>Biên bản gửi Trưởng kho và lưu kèm ảnh chứng cứ; phiên cảng giữ nguyên dữ liệu gốc.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label>Loại sai lệch</Label>
              <RadioGroup value={kind} onValueChange={(v) => setKind(String(v))} className="grid grid-cols-2 gap-2">
                {DISCREPANCY_TYPES.map((t) => (
                  <Label key={t} className="flex items-center gap-2 rounded-lg border p-3 font-normal has-data-checked:border-foreground">
                    <RadioGroupItem value={t} /> {t}
                  </Label>
                ))}
              </RadioGroup>
            </div>
            <div className="grid grid-cols-3 gap-3 rounded-xl bg-muted/60 p-3 text-sm">
              <Field label="Khai cảng">{selected?.declaredBags} bao</Field>
              <Field label="Thực đếm">{counted} bao</Field>
              <Field label="Chênh lệch">{diff > 0 ? `+${diff}` : diff}</Field>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="note">Mô tả*</Label>
              <Textarea id="note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="vd: Pallet 3 thiếu 1 bao, niêm phong container còn nguyên." />
            </div>
            {/* BR-RCV-07: biên bản sai lệch bắt buộc kèm ảnh */}
            <PhotoCaptureGroup
              title="Ảnh hiện trạng*"
              hint="Bắt buộc ít nhất 1 ảnh"
              photos={evidence}
              onAdd={(added) => setEvidence((p) => [...p, ...added])}
              onRemove={(id) => setEvidence((p) => p.filter((x) => x.id !== id))}
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setReportOpen(false)}>Hủy</Button>
            <Button
              variant="danger"
              disabled={!note.trim() || evidence.length === 0}
              onClick={() => {
                finish("SAI_LECH");
                setReportOpen(false);
                setNote("");
                setEvidence([]);
                toast.warning("Đã phát hành biên bản sai lệch", { description: `Kèm ${evidence.length} ảnh, đã gửi Trưởng kho.` });
              }}
            >
              Phát hành biên bản
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageBody>
  );
}
