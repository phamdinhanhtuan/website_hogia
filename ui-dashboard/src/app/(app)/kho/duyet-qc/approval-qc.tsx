"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight, Check, CircleCheck, CircleX, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { PageTabsList, PageTabsTrigger } from "@/components/common/page-tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageBody, PageHeader, Panel, PanelHead, Field } from "@/components/common/page";
import { Pill, TemSwatch } from "@/components/common/status";
import { LOTS, PENDING_APPROVAL, materialName, type Lot, type PendingApproval } from "@/lib/mock-data";
import { DEMO_TODAY, daysBetween, formatDate } from "@/lib/dates";
import { formatWeight } from "@/lib/weight";
import { cn } from "@/lib/utils";

const FLOW = [
  { label: "Chờ duyệt phiên", tone: "bg-info" },
  { label: "Biệt trữ QC · Tem Vàng", tone: "bg-warning" },
  { label: "Đạt · Tem Xanh", tone: "bg-success" },
  { label: "Không đạt · Tem Đỏ", tone: "bg-danger" },
];

export function ApprovalQc() {
  const [pending, setPending] = useState(PENDING_APPROVAL);
  const [quarantine, setQuarantine] = useState<Lot[]>(LOTS.filter((l) => l.status === "BIET_TRU"));
  const [decided, setDecided] = useState<{ lot: Lot; pass: boolean; cert: string }[]>([]);
  const [dialog, setDialog] = useState<{ lot: Lot; pass: boolean } | null>(null);
  const [cert, setCert] = useState("");
  const [note, setNote] = useState("");

  const approve = (p: PendingApproval) => {
    setPending((ps) => ps.filter((x) => x.lot !== p.lot));
    setQuarantine((q) => [{ ...LOTS[0], code: p.lot, material: p.material, bags: p.bags, spec: p.spec, remaining: p.bags * p.spec, exp: p.exp, portSession: p.port, status: "BIET_TRU", qcSince: DEMO_TODAY }, ...q]);
    toast.success(`Đã duyệt ${p.lot} → Biệt trữ QC`, { description: "In Tem Vàng · khóa xuất cứng toàn bộ bao." });
  };

  const decide = () => {
    if (!dialog) return;
    setQuarantine((q) => q.filter((l) => l.code !== dialog.lot.code));
    setDecided((d) => [{ lot: dialog.lot, pass: dialog.pass, cert }, ...d]);
    if (dialog.pass) toast.success(`${dialog.lot.code}: QC Đạt — Tem Xanh`, { description: `Mở khóa ${formatWeight(dialog.lot.remaining)} sẵn sàng xuất.` });
    else toast.error(`${dialog.lot.code}: QC Không đạt — Tem Đỏ`, { description: "Khóa vĩnh viễn, không thể xuất." });
    setDialog(null);
    setCert("");
    setNote("");
  };

  return (
    <PageBody>
      <PageHeader
        title="Duyệt phiên & Biệt trữ QC"
        wbs="3.4"
      />

      <div className="col-span-12 flex flex-wrap items-center gap-2 rounded-2xl border bg-background p-3">
        {FLOW.map((f, i) => (
          <span key={f.label} className="flex items-center gap-2 text-sm">
            <span className={cn("size-2.5 rounded-full", f.tone)} />
            {f.label}
            {i < 2 && <ArrowRight className="size-3.5 text-muted-foreground" />}
            {i === 2 && <span className="text-muted-foreground">/</span>}
          </span>
        ))}
      </div>

      <Tabs defaultValue="approve" className="col-span-12 gap-4">
        <PageTabsList>
          <PageTabsTrigger value="approve">Trưởng kho duyệt <Pill tone="info" dot={false} className="h-5 px-1.5">{pending.length}</Pill></PageTabsTrigger>
          <PageTabsTrigger value="qc">QC kiểm nghiệm <Pill tone="warning" dot={false} className="h-5 px-1.5">{quarantine.length}</Pill></PageTabsTrigger>
        </PageTabsList>

        <TabsContent value="approve" className="grid gap-4 sm:gap-6 lg:grid-cols-2">
          {pending.length === 0 && <Panel className="py-14 text-center text-sm text-muted-foreground lg:col-span-2">Không còn phiên chờ duyệt.</Panel>}
          {pending.map((p) => {
            const allOk = p.checks.every((c) => c.ok);
            return (
              <Panel key={p.lot}>
                <PanelHead title={p.lot} description={`${materialName(p.material)} · ${p.bags} bao × ${formatWeight(p.spec)} · HSD ${formatDate(p.exp)}`} action={allOk ? <Pill tone="success">Đủ điều kiện</Pill> : <Pill tone="caution">Chưa đủ</Pill>} />
                <ul className="grid gap-2 px-5 pb-5 sm:px-6">
                  {p.checks.map((c) => (
                    <li key={c.label} className="flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-sm">
                      <span className="flex items-center gap-2">
                        {c.ok ? <CircleCheck className="size-4 text-success-ink" /> : <CircleX className="size-4 text-caution-ink" />}
                        {c.label}
                      </span>
                      <span className="text-xs text-muted-foreground">{c.detail}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex justify-end gap-2 border-t px-5 py-4 sm:px-6">
                  <Button size="lg" className="h-11 rounded-xl" disabled={!allOk} onClick={() => approve(p)}>
                    <ShieldCheck /> Phê duyệt → Biệt trữ
                  </Button>
                </div>
              </Panel>
            );
          })}
        </TabsContent>

        <TabsContent value="qc" className="grid gap-4 sm:gap-6">
          <Panel>
            <PanelHead title="Lô đang Biệt trữ" description="Khóa xuất cứng cho tới khi QC kết luận" />
            <div className="grid gap-3 px-5 pb-5 sm:px-6">
              {quarantine.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">Không còn lô biệt trữ.</p>}
              {quarantine.map((l) => {
                const waited = l.qcSince ? daysBetween(l.qcSince, DEMO_TODAY) : 0;
                return (
                  <div key={l.code} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4">
                    <div className="flex items-center gap-4">
                      <TemSwatch tem="Vàng" />
                      <div>
                        <p className="font-medium">{l.code}</p>
                        <p className="text-xs text-muted-foreground">{materialName(l.material)} · {l.bags} bao · {formatWeight(l.remaining)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {waited > 7 ? <Pill tone="warning">Chờ QC {waited} ngày</Pill> : <Pill>Chờ {waited} ngày</Pill>}
                      <Button variant="outline" className="h-11 rounded-xl border-danger/40 text-danger-ink hover:bg-danger/10" onClick={() => setDialog({ lot: l, pass: false })}>
                        <CircleX /> Không đạt
                      </Button>
                      <Button className="h-11 rounded-xl bg-success text-background hover:bg-success/90" onClick={() => setDialog({ lot: l, pass: true })}>
                        <Check /> Đạt
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>
          {decided.length > 0 && (
            <Panel>
              <PanelHead title="Vừa kết luận" />
              <ul className="grid gap-2 px-5 pb-5 sm:px-6">
                {decided.map((d) => (
                  <li key={d.lot.code} className="flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm">
                    <span className="flex items-center gap-3"><TemSwatch tem={d.pass ? "Xanh" : "Đỏ"} /> {d.lot.code}</span>
                    <span className="text-xs text-muted-foreground">Phiếu KN {d.cert}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={!!dialog} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{dialog?.pass ? "Kết luận QC Đạt" : "Kết luận QC Không đạt"} — {dialog?.lot.code}</DialogTitle>
            <DialogDescription>
              {dialog?.pass
                ? "Đổi sang Tem Xanh và mở khóa remaining_weight để xuất sản xuất."
                : "Đổi sang Tem Đỏ và khóa vĩnh viễn. Thao tác không thể hoàn tác."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 rounded-xl bg-muted/60 p-3">
            <Field label="Nguyên liệu">{dialog && materialName(dialog.lot.material)}</Field>
            <Field label="Khối lượng">{dialog && formatWeight(dialog.lot.remaining)}</Field>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="cert">Số phiếu kiểm nghiệm*</Label>
            <Input id="cert" className="h-11" value={cert} onChange={(e) => setCert(e.target.value)} placeholder="vd: KN-2612-118" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="qc-note">Ghi chú{dialog?.pass ? "" : "*"}</Label>
            <Textarea id="qc-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder={dialog?.pass ? "Tùy chọn" : "Chỉ tiêu không đạt, vd: Độ ẩm 7,2% > 5,0%"} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>Hủy</Button>
            <Button
              variant={dialog?.pass ? "default" : "destructive"}
              className={cn(dialog?.pass && "bg-success text-background hover:bg-success/90")}
              disabled={!cert.trim() || (!dialog?.pass && !note.trim())}
              onClick={decide}
            >
              {dialog?.pass ? "Xác nhận Đạt" : "Xác nhận Không đạt"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageBody>
  );
}
