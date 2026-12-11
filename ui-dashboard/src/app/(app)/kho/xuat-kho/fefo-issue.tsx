"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Ban, Check, CircleAlert, Radio, ScanLine, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageBody, PageHeader, Panel, PanelHead } from "@/components/common/page";
import { ActionBar } from "@/components/common/action-bar";
import { Pill } from "@/components/common/status";
import { OVERRIDES, materialName, type OverrideRequest } from "@/lib/mock-data";
import { suggestFefo } from "@/lib/fefo";
import { formatDate, formatDateTime } from "@/lib/dates";
import { formatWeight } from "@/lib/weight";
import { cn } from "@/lib/utils";

const MIN_REASON = 20;
const MATERIAL_OPTIONS = ["PARA", "TBS", "LAC"];

const TIER_LABEL: Record<1 | 2 | 3, string> = { 1: "Ưu tiên 1: bao dùng dở", 2: "Ưu tiên 2: HSD gần nhất", 3: "Ưu tiên 3: số thứ tự bao nhỏ nhất" };

type Req = OverrideRequest & { fresh?: boolean };

export function FefoIssue() {
  const [material, setMaterial] = useState("PARA");
  const { candidates, skipped } = useMemo(() => suggestFefo(material), [material]);
  const [taken, setTaken] = useState<string[]>([]);
  const expected = candidates.find((c) => !taken.includes(c.qr));
  const [scan, setScan] = useState("");
  const [blocked, setBlocked] = useState<{ scanned: string; expected: string } | null>(null);
  const [overrideOpen, setOverrideOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [requests, setRequests] = useState<Req[]>(OVERRIDES);

  const check = (code: string) => {
    const c = code.trim();
    if (!c || !expected) return;
    setScan("");
    if (c === expected.qr) {
      setTaken((t) => [...t, c]);
      setBlocked(null);
      toast.success("Đúng quy tắc, lấy bao này", { description: c });
      return;
    }
    const skip = skipped.find((s) => s.qr === c);
    if (skip) {
      setBlocked(null);
      toast.error(`Chặn xuất: ${skip.reason}`, { description: c });
      return;
    }
    setBlocked({ scanned: c, expected: expected.qr });
  };

  const sendOverride = () => {
    if (!blocked) return;
    const req: Req = {
      id: `NL-00${92 + requests.length - OVERRIDES.length}`,
      requester: "Phạm Quốc Bảo",
      material,
      suggestedBag: blocked.expected,
      scannedBag: blocked.scanned,
      reason: reason.trim(),
      at: "2026-12-11T08:45",
      status: "CHO_DUYET",
      fresh: true,
    };
    setOverrideOpen(false);
    setReason("");
    toast.info("Đã gửi yêu cầu cho Trưởng kho", { description: "Trưởng kho nhận thông báo ngay." });
    setTimeout(() => setRequests((r) => [req, ...r]), 700);
  };

  const resolve = (id: string, ok: boolean) => {
    const r = requests.find((x) => x.id === id);
    setRequests((rs) => rs.map((x) => (x.id === id ? { ...x, status: ok ? "DA_DUYET" : "TU_CHOI", fresh: false } : x)));
    if (ok && r && blocked && r.scannedBag === blocked.scanned) {
      setTaken((t) => [...t, r.scannedBag]);
      setBlocked(null);
    }
    if (ok) toast.success(`Đã duyệt ngoại lệ ${id}`);
    else toast.warning(`Đã từ chối ${id}`);
  };

  const altBag = candidates.find((c) => c.qr !== expected?.qr && !taken.includes(c.qr));

  return (
    <PageBody>
      <PageHeader
        title="Xuất kho cho sản xuất theo FEFO"
        actions={
          <Select
            value={material}
            onValueChange={(v) => {
              setMaterial(String(v));
              setTaken([]);
              setBlocked(null);
            }}
          >
            <SelectTrigger className="h-10 min-w-56 rounded-xl" aria-label="Nguyên liệu"><SelectValue>{materialName(material)}</SelectValue></SelectTrigger>
            <SelectContent>
              {MATERIAL_OPTIONS.map((m) => <SelectItem key={m} value={m}>{materialName(m)}</SelectItem>)}
            </SelectContent>
          </Select>
        }
      />

      <div className="col-span-12 grid content-start gap-4 sm:gap-6 xl:col-span-8">
        <Panel>
          <PanelHead title="Quét bao để xuất" description="LSX-2612-01 · Lô pha chế 12" />
          <div className="grid gap-4 px-5 pb-5 sm:px-6">
            {expected ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted/60 p-4">
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Bao phải lấy tiếp theo</p>
                  <p className="truncate font-mono text-lg font-semibold">{expected.qr}</p>
                  <p className="text-xs text-muted-foreground">{TIER_LABEL[expected.tier]} · còn {formatWeight(expected.remaining)} · HSD {formatDate(expected.exp)}</p>
                </div>
                <Pill tone="info">{taken.length} bao đã lấy</Pill>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Không còn bao hợp lệ.</p>
            )}
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                check(scan);
              }}
            >
              <Input className="h-12 flex-1 rounded-xl font-mono text-sm" placeholder="Quét / gõ mã QR bao" value={scan} onChange={(e) => setScan(e.target.value)} aria-label="Mã QR bao" />
            </form>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" className="h-11" disabled={!expected} onClick={() => expected && check(expected.qr)}><Check /> Mô phỏng quét đúng bao</Button>
              <Button variant="secondary" className="h-11" disabled={!altBag} onClick={() => altBag && check(altBag.qr)}><CircleAlert /> Mô phỏng quét sai thứ tự</Button>
              {skipped[0] && <Button variant="secondary" className="h-11" onClick={() => check(skipped[0].qr)}><Ban /> Mô phỏng quét bao bị khóa</Button>}
            </div>
            {blocked && (
              <Alert variant="destructive" className="rounded-xl border-danger/40 bg-danger/5 p-4">
                <CircleAlert />
                <AlertTitle>Chặn xuất: sai quy tắc FEFO</AlertTitle>
                <AlertDescription>
                  <p>Đã quét <span className="font-mono">{blocked.scanned}</span>, nhưng phải lấy <span className="font-mono">{blocked.expected}</span> trước. Quét lại đúng bao, hoặc xin Trưởng kho duyệt ngoại lệ.</p>
                </AlertDescription>
              </Alert>
            )}
          </div>
        </Panel>

        <Panel>
          <PanelHead title="Thứ tự gợi ý" description={`${candidates.length} bao hợp lệ · ${skipped.length} bao bị bỏ qua`} />
          <div className="overflow-x-auto px-2 pb-3">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">#</TableHead>
                  <TableHead>Mã bao</TableHead>
                  <TableHead>Tầng</TableHead>
                  <TableHead>HSD</TableHead>
                  <TableHead className="pr-4 text-right">Còn lại</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {candidates.slice(0, 8).map((c, i) => (
                  <TableRow key={c.qr} className={cn(taken.includes(c.qr) && "opacity-40", c.qr === expected?.qr && "bg-muted/60")}>
                    <TableCell className="pl-4 tabular-nums">{i + 1}</TableCell>
                    <TableCell className="font-mono text-xs">{c.qr}</TableCell>
                    <TableCell><Pill tone={c.tier === 1 ? "caution" : c.tier === 2 ? "info" : "neutral"} dot={false}>{TIER_LABEL[c.tier]}</Pill></TableCell>
                    <TableCell className="tabular-nums">{formatDate(c.exp)}</TableCell>
                    <TableCell className="pr-4 text-right tabular-nums">{formatWeight(c.remaining)}</TableCell>
                  </TableRow>
                ))}
                {skipped.slice(0, 4).map((s) => (
                  <TableRow key={s.qr} className="text-muted-foreground">
                    <TableCell className="pl-4"><Ban className="size-3.5" /></TableCell>
                    <TableCell className="font-mono text-xs line-through">{s.qr}</TableCell>
                    <TableCell><Pill tone="danger" dot={false}>Bỏ qua · {s.reason}</Pill></TableCell>
                    <TableCell className="tabular-nums">{formatDate(s.exp)}</TableCell>
                    <TableCell className="pr-4 text-right tabular-nums">{formatWeight(s.remaining)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Panel>
      </div>

      <div className="col-span-12 xl:col-span-4">
        <Panel className="xl:sticky xl:top-22">
          <PanelHead title="Yêu cầu ngoại lệ" description="Trưởng kho nhận ngay khi gửi" action={<Pill tone="success"><Radio className="size-3" /> Trực tuyến</Pill>} />
          <ul className="grid gap-3 px-5 pb-5 sm:px-6">
            {requests.map((r) => (
              <li key={r.id} className={cn("grid gap-2 rounded-xl border p-3", r.fresh && "animate-in fade-in slide-in-from-top-2 border-warning bg-warning/8")}>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-medium">{r.id} {r.fresh && <Pill tone="warning" dot={false} className="h-5">Mới</Pill>}</span>
                  <Pill tone={r.status === "CHO_DUYET" ? "warning" : r.status === "DA_DUYET" ? "success" : "danger"}>
                    {r.status === "CHO_DUYET" ? "Chờ duyệt" : r.status === "DA_DUYET" ? "Đã duyệt" : "Từ chối"}
                  </Pill>
                </div>
                <p className="text-xs text-muted-foreground">{r.requester} · {materialName(r.material)} · {formatDateTime(r.at)}</p>
                <p className="break-all text-xs">Gợi ý <span className="font-mono">{r.suggestedBag}</span><br />Xin lấy <span className="font-mono">{r.scannedBag}</span></p>
                <p className="rounded-lg bg-muted/60 p-2 text-xs">“{r.reason}”</p>
                {r.status === "CHO_DUYET" && (
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="danger" className="h-10" onClick={() => resolve(r.id, false)}><X /> Từ chối</Button>
                    <Button variant="confirm" className="h-10" onClick={() => resolve(r.id, true)}><Check /> Duyệt</Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      {/* Thanh hành động (05-screens-tablet T7): Quét lại trái; Xin duyệt ngoại lệ (W) cách ≥24px; Quét QR xác nhận (P) cực phải */}
      <ActionBar
        back={
          blocked && (
            <Button variant="ghost" onClick={() => setBlocked(null)}>
              Quét lại
            </Button>
          )
        }
        note={blocked ? "Bao vừa quét sai thứ tự FEFO, chưa được xuất." : !scan.trim() ? "Quét hoặc gõ mã QR trên bao." : undefined}
        risk={
          blocked && (
            <Button variant="warning" onClick={() => setOverrideOpen(true)}>
              <Send /> Xin duyệt ngoại lệ
            </Button>
          )
        }
        primary={
          <Button size="lg" disabled={!scan.trim() || !!blocked} onClick={() => check(scan)}>
            <ScanLine /> Quét QR xác nhận
          </Button>
        }
      />

      <Dialog open={overrideOpen} onOpenChange={setOverrideOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Xin duyệt ngoại lệ xuất kho</DialogTitle>
            <DialogDescription>Lý do tối thiểu {MIN_REASON} ký tự. Yêu cầu và quyết định được ghi vào nhật ký bất biến.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-1.5">
            <Label htmlFor="reason">Lý do*</Label>
            <Textarea id="reason" rows={4} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="vd: Bao gợi ý nằm dưới cùng pallet, xe nâng đang bảo trì…" aria-invalid={reason.length > 0 && reason.trim().length < MIN_REASON} />
            <p className={cn("text-right text-xs tabular-nums", reason.trim().length >= MIN_REASON ? "text-success-ink" : "text-muted-foreground")}>
              {reason.trim().length}/{MIN_REASON} ký tự
            </p>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOverrideOpen(false)}>Hủy</Button>
            <Button variant="warning" disabled={reason.trim().length < MIN_REASON} onClick={sendOverride}><Send /> Xin duyệt ngoại lệ</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageBody>
  );
}
