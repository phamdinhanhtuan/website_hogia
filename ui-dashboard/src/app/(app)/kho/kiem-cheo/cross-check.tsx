"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Camera, CheckCircle2, CircleAlert, ScanLine, Send, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { PageTabsList, PageTabsTrigger } from "@/components/common/page-tabs";
import { PageBody, PageHeader, Panel, PanelHead } from "@/components/common/page";
import { ActionBar } from "@/components/common/action-bar";
import { Pill } from "@/components/common/status";
import { bagQr } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const LOT = "L2612-PARA-03";
const TOTAL = 40;
const PALLETS = 4; // 10 bao/pallet
const ALL = Array.from({ length: TOTAL }, (_, i) => bagQr(LOT, i + 1, TOTAL));

type ScanResult = { code: string; ok: boolean; message: string; at: string };

export function CrossCheck() {
  const [tab, setTab] = useState("tk1");

  /* ---------- Thủ kho 1 ---------- */
  const [requirePhoto, setRequirePhoto] = useState(true);
  const [labeled, setLabeled] = useState<boolean[]>(() => Array(PALLETS).fill(false));
  const [photos, setPhotos] = useState<boolean[]>(() => Array(PALLETS).fill(false));
  const [tk1Done, setTk1Done] = useState(false);
  const tk1Ready = labeled.every(Boolean) && (!requirePhoto || photos.every(Boolean));

  /* ---------- Thủ kho 2 ---------- */
  const [scans, setScans] = useState<ScanResult[]>([]);
  const [input, setInput] = useState("");
  const okSet = useMemo(() => new Set(scans.filter((s) => s.ok).map((s) => s.code)), [scans]);
  const [tk2Done, setTk2Done] = useState(false);

  const scan = (raw: string) => {
    const code = raw.trim();
    if (!code) return;
    const time = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    let res: ScanResult;
    if (!ALL.includes(code)) {
      res = { code, ok: false, message: code.startsWith(LOT) ? "Mã không hợp lệ, nghi tem giả hoặc in lỗi" : "Bao không thuộc lô đang kiểm", at: time };
    } else if (okSet.has(code)) {
      res = { code, ok: false, message: "Đã quét trước đó (trùng)", at: time };
    } else {
      res = { code, ok: true, message: "Khớp", at: time };
    }
    setScans((s) => [res, ...s]);
    setInput("");
    if (!res.ok) toast.error(res.message, { description: code });
  };

  /** Mô phỏng quét liên tiếp n bao chưa quét (demo cho nhanh). */
  const scanNext = (n: number) => {
    const time = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const next = ALL.filter((c) => !okSet.has(c)).slice(0, n);
    setScans((s) => [...next.map((code) => ({ code, ok: true, message: "Khớp", at: time })).reverse(), ...s]);
  };

  return (
    <PageBody>
      <PageHeader
        title="Kiểm chéo dán tem 2 lớp"
        actions={<Pill tone="info">Lô {LOT} · {TOTAL} bao</Pill>}
      />

      <Tabs value={tab} onValueChange={(v) => setTab(String(v))} className="col-span-12 gap-4">
        <PageTabsList>
          <PageTabsTrigger value="tk1">
            <Tag /> Thủ kho 1 · Dán tem {tk1Done && <CheckCircle2 className="text-success-ink" />}
          </PageTabsTrigger>
          <PageTabsTrigger value="tk2">
            <ScanLine /> Thủ kho 2 · Quét kiểm chéo {tk2Done && <CheckCircle2 className="text-success-ink" />}
          </PageTabsTrigger>
        </PageTabsList>

        <TabsContent value="tk1">
          <Panel>
            <PanelHead
              title="Xác nhận dán tem theo pallet"
              description="Mỗi pallet 10 bao. Chạm để đánh dấu đã dán, chụp ảnh minh chứng."
              action={
                <div className="flex items-center gap-2">
                  <Switch id="req-photo" checked={requirePhoto} onCheckedChange={setRequirePhoto} disabled={tk1Done} />
                  <Label htmlFor="req-photo" className="font-normal">Bắt buộc ảnh minh chứng</Label>
                </div>
              }
            />
            <div className="grid gap-3 px-5 pb-5 sm:grid-cols-2 sm:px-6">
              {labeled.map((done, i) => (
                <div key={i} className={cn("grid gap-3 rounded-xl border p-4", done && "border-success bg-success/5")}>
                  <div className="flex items-center justify-between">
                    <p className="font-medium">Pallet {i + 1}</p>
                    <span className="text-xs text-muted-foreground tabular-nums">Bao {String(i * 10 + 1).padStart(2, "0")}–{String(i * 10 + 10).padStart(2, "0")}/{TOTAL}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant={done ? "confirm" : "secondary"}
                      className="h-14 text-sm"
                      disabled={tk1Done}
                      onClick={() => setLabeled((l) => l.map((v, j) => (j === i ? !v : v)))}
                    >
                      <Tag /> {done ? "Đã dán tem" : "Đánh dấu đã dán"}
                    </Button>
                    <Button
                      variant="secondary"
                      className={cn("h-14 text-sm", photos[i] && "border-success text-success-ink")}
                      disabled={tk1Done}
                      onClick={() => setPhotos((p) => p.map((v, j) => (j === i ? true : v)))}
                    >
                      <Camera /> {photos[i] ? "Đã chụp ảnh" : "Chụp minh chứng"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </TabsContent>

        <TabsContent value="tk2" className="grid grid-cols-12 gap-4 sm:gap-6">
          <Panel className="col-span-12 lg:col-span-7">
            <PanelHead title="Quét QR bằng camera" description={tk1Done ? "Đưa mã QR trên bao vào khung." : "Cần Thủ kho 1 xác nhận dán tem trước."} />
            <div className="grid gap-4 px-5 pb-6 sm:px-6">
              <div className="relative grid aspect-video place-items-center overflow-hidden rounded-2xl bg-foreground text-background">
                <div className="size-44 rounded-3xl border-[3px] border-background/80" />
                <span className="absolute inset-x-16 top-1/2 h-0.5 bg-danger" />
                <span className="absolute bottom-3 text-xs text-background/70">Camera sau</span>
              </div>
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  scan(input);
                }}
              >
                <Input className="h-12 flex-1 rounded-xl font-mono text-sm" placeholder="Hoặc gõ/dán mã QR" value={input} onChange={(e) => setInput(e.target.value)} disabled={!tk1Done || tk2Done} aria-label="Mã QR" />
                <Button type="submit" variant="secondary" className="h-12" disabled={!tk1Done || tk2Done}>Kiểm tra</Button>
              </form>
              <div className="grid grid-cols-3 gap-2">
                <Button size="lg" className="h-14" disabled={!tk1Done || tk2Done || okSet.size === TOTAL} onClick={() => scanNext(1)}>
                  <ScanLine /> Quét 1 bao
                </Button>
                <Button size="lg" variant="secondary" className="h-14" disabled={!tk1Done || tk2Done || okSet.size === TOTAL} onClick={() => scanNext(10)}>
                  Quét nhanh 10
                </Button>
                <Button size="lg" variant="secondary" className="h-14" disabled={!tk1Done || tk2Done} onClick={() => scan(`${LOT}-07/${TOTAL}-ZZZZZZ`)}>
                  <CircleAlert /> Mô phỏng mã lỗi
                </Button>
              </div>
            </div>
          </Panel>

          <Panel className="col-span-12 lg:col-span-5">
            <PanelHead title="Tiến độ kiểm chéo" description={`${okSet.size}/${TOTAL} bao khớp`} />
            <div className="grid gap-4 px-5 pb-5 sm:px-6">
              <Progress value={(okSet.size / TOTAL) * 100} aria-label="Tiến độ quét" />
              <div className="grid grid-cols-10 gap-1">
                {ALL.map((c, i) => (
                  <span key={c} title={c} className={cn("grid aspect-square place-items-center rounded-md text-xs tabular-nums", okSet.has(c) ? "bg-success text-primary-foreground" : "bg-muted text-muted-foreground")}>
                    {i + 1}
                  </span>
                ))}
              </div>
              <ul className="grid max-h-64 gap-2 overflow-y-auto">
                {scans.slice(0, 12).map((s, i) => (
                  <li key={`${s.code}-${i}`} className="flex items-start justify-between gap-2 rounded-lg border px-3 py-2 text-xs">
                    <span className="grid gap-0.5">
                      <span className="font-mono">{s.code}</span>
                      <span className={s.ok ? "text-success-ink" : "text-danger-ink"}>{s.message}</span>
                    </span>
                    <span className="text-muted-foreground tabular-nums">{s.at}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Panel>
        </TabsContent>
      </Tabs>

      {/* Thanh hành động (05-screens-tablet T3, T4): đổi theo tab, 1 nút Confirm cực phải */}
      {tab === "tk1" ? (
        <ActionBar
          note={
            tk1Done
              ? "Đã xác nhận dán tem. Chờ Thủ kho 2 kiểm chéo."
              : `${labeled.filter(Boolean).length}/${PALLETS} pallet đã dán · ${photos.filter(Boolean).length} ảnh${tk1Ready ? "" : requirePhoto ? ". Cần dán đủ và chụp ảnh mọi pallet." : ". Cần dán đủ mọi pallet."}`
          }
          primary={
            <Button
              size="lg"
              variant="confirm"
              disabled={!tk1Ready || tk1Done}
              onClick={() => {
                setTk1Done(true);
                toast.success("Thủ kho 1 đã xác nhận dán tem. Chờ Thủ kho 2 kiểm chéo.");
              }}
            >
              <CheckCircle2 /> {tk1Done ? "Đã xác nhận" : "Xác nhận đã dán tem"}
            </Button>
          }
        />
      ) : (
        <ActionBar
          note={
            tk2Done
              ? "Đã gửi Trưởng kho duyệt vào Biệt trữ QC."
              : !tk1Done
                ? "Cần Thủ kho 1 xác nhận dán tem trước."
                : `${okSet.size}/${TOTAL} bao khớp${okSet.size === TOTAL ? "." : ". Quét đủ mọi bao để xác nhận."}`
          }
          primary={
            <Button
              size="lg"
              variant="confirm"
              disabled={okSet.size !== TOTAL || tk2Done}
              onClick={() => {
                setTk2Done(true);
                toast.success("Đã xác nhận kiểm chéo lần 2", { description: "Phiên chuyển sang Trưởng kho duyệt vào Biệt trữ QC." });
              }}
            >
              <Send /> {tk2Done ? "Đã gửi Trưởng kho duyệt" : "Xác nhận kiểm chéo lần 2"}
            </Button>
          }
        />
      )}
    </PageBody>
  );
}
