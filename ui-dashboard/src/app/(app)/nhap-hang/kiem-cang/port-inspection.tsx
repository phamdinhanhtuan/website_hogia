"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Check, FileImage, Lock, QrCode, ScanText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageBody, PageHeader, Panel, PanelHead, Field } from "@/components/common/page";
import { Pill } from "@/components/common/status";
import { CONFIDENCE_THRESHOLD, OCR_RESULT, PORT_SESSIONS, PORT_STATUS, materialName, type OcrField } from "@/lib/mock-data";
import { DEMO_TODAY, formatDate, formatDateTime } from "@/lib/dates";
import { MAX_EDGE } from "@/lib/image-compress";
import { PhotoCaptureGroup, type CapturedPhoto } from "@/components/common/photo-capture";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";
import { ActionBar } from "@/components/common/action-bar";

type PhotoKind = "van-don" | "packing-list" | "tem-nhan" | "hien-trang";
const PHOTO_KINDS: { key: PhotoKind; label: string; hint: string }[] = [
  { key: "van-don", label: "Vận đơn", hint: "Bill of Lading" },
  { key: "packing-list", label: "Packing List", hint: "Danh sách đóng gói" },
  { key: "tem-nhan", label: "Tem nhãn bao bì", hint: "Mã lô, NSX, HSD" },
  { key: "hien-trang", label: "Ảnh hiện trạng", hint: "Container, pallet, bao" },
];

type Photo = CapturedPhoto & { kind: PhotoKind };

const SAMPLE_PHOTOS: Photo[] = [
  { id: "s1", kind: "van-don", name: "van-don.jpg", original: 4_812_000, compressed: 612_000, size: "1920×1440" },
  { id: "s2", kind: "packing-list", name: "packing-list.jpg", original: 3_950_000, compressed: 540_000, size: "1440×1920" },
  { id: "s3", kind: "tem-nhan", name: "tem-1.jpg", original: 5_120_000, compressed: 701_000, size: "1920×1440" },
  { id: "s4", kind: "tem-nhan", name: "tem-2.jpg", original: 4_990_000, compressed: 688_000, size: "1920×1440" },
  { id: "s5", kind: "hien-trang", name: "pallet.jpg", original: 6_201_000, compressed: 803_000, size: "1920×1080" },
];

type FieldState = OcrField & { edited: boolean; confirmed: boolean };

const STEPS = ["Chụp ảnh chứng từ", "AI trích xuất", "Đối soát & bổ sung", "Chốt phiên lớp 1"];

export function PortInspection() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [extracting, setExtracting] = useState(false);
  const [fields, setFields] = useState<FieldState[] | null>(null);
  const [scanOpen, setScanOpen] = useState(false);
  const [scanText, setScanText] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [locked, setLocked] = useState(false);

  const step = locked ? 3 : fields ? 2 : photos.length ? 1 : 0;

  const extract = () => {
    setExtracting(true);
    setTimeout(() => {
      setFields(OCR_RESULT.map((f) => ({ ...f, edited: false, confirmed: f.confidence >= CONFIDENCE_THRESHOLD })));
      setExtracting(false);
      toast.info("Đã đọc xong chứng từ. Kiểm tra lại các ô được tô màu.");
    }, 1400);
  };

  const update = (key: string, value: string) =>
    setFields((fs) => fs && fs.map((f) => (f.key === key ? { ...f, value, edited: true, confirmed: true } : f)));
  const confirm = (key: string) => setFields((fs) => fs && fs.map((f) => (f.key === key ? { ...f, confirmed: true } : f)));

  const get = (key: string) => fields?.find((f) => f.key === key)?.value ?? "";
  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!fields) return e;
    const mfg = get("mfg");
    const exp = get("exp");
    if (mfg && mfg > DEMO_TODAY) e.mfg = "NSX không được sau ngày hiện tại.";
    if (mfg && exp && exp <= mfg) e.exp = "HSD phải sau NSX.";
    if (!/^\d+$/.test(get("bags")) || Number(get("bags")) <= 0) e.bags = "Số bao phải là số nguyên dương.";
    fields.forEach((f) => {
      if (!f.value.trim()) e[f.key] = "Bắt buộc nhập.";
    });
    return e;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fields]);
  const pending = fields?.filter((f) => !f.confirmed).length ?? 0;
  const canLock = !!fields && pending === 0 && Object.keys(errors).length === 0 && photos.length > 0 && !locked;

  const applyScan = () => {
    const lot = scanText.trim().split(/[|;]/)[0];
    if (!lot) return;
    update("supplierLot", lot);
    setScanOpen(false);
    setScanText("");
    toast.success("Đã điền Mã lô NCC từ mã QR.");
  };

  return (
    <PageBody>
      <PageHeader
        title="Kiểm hàng tại cảng"
        actions={
          locked ? (
            <Pill tone="success"><Lock className="size-3" /> Đã chốt lớp 1</Pill>
          ) : (
            <Pill tone="info">Phiên KC-2612-005 · đang kiểm</Pill>
          )
        }
      />

      {/* Các bước */}
      <ol className="col-span-12 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STEPS.map((s, i) => (
          <li key={s} className={cn("flex items-center gap-2.5 rounded-xl border bg-background px-3 py-2.5 text-sm", i === step && "border-foreground", i < step && "text-muted-foreground")}>
            <span className={cn("grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold", i < step ? "bg-success text-primary-foreground" : i === step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
              {i < step ? <Check className="size-3.5" /> : i + 1}
            </span>
            <span className="truncate">{s}</span>
          </li>
        ))}
      </ol>

      {/* Cột trái: ảnh + form */}
      <div className="col-span-12 grid gap-4 sm:gap-6 xl:col-span-8">
        <Panel>
          <PanelHead
            title="Ảnh chứng từ"
            description={`Ảnh tự nén (cạnh dài tối đa ${MAX_EDGE}px) trước khi tải lên.`}
            action={
              !photos.length && (
                <Button variant="secondary" onClick={() => setPhotos(SAMPLE_PHOTOS)}>
                  <FileImage /> Dùng bộ ảnh mẫu
                </Button>
              )
            }
          />
          <div className="grid gap-4 px-5 pb-5 sm:grid-cols-2 sm:px-6 sm:pb-6">
            {PHOTO_KINDS.map((k) => {
              const list = photos.filter((p) => p.kind === k.key);
              return (
                <PhotoCaptureGroup
                  key={k.key}
                  title={k.label}
                  hint={k.hint}
                  photos={list}
                  disabled={locked}
                  onAdd={(added) => setPhotos((p) => [...p, ...added.map((x) => ({ ...x, kind: k.key }))])}
                  onRemove={(id) => setPhotos((ps) => ps.filter((x) => x.id !== id))}
                />
              );
            })}
          </div>
        </Panel>

        <Panel>
          <PanelHead
            title="Đối soát kết quả AI"
            description={`Ô tô vàng hoặc đỏ có độ tin cậy dưới ${CONFIDENCE_THRESHOLD.toLocaleString("vi-VN")}, cần người kiểm xác nhận hoặc sửa.`}
            action={
              fields &&
              !locked && (
                <Button variant="secondary" disabled={extracting} onClick={extract}>
                  {extracting ? <Spinner /> : <ScanText />} Trích xuất lại
                </Button>
              )
            }
          />
          {!fields ? (
            <div className="mx-5 mb-6 grid place-items-center gap-2 rounded-xl border border-dashed py-10 text-center sm:mx-6">
              <ScanText className="size-6 text-muted-foreground" />
              <p className="text-sm font-medium">{extracting ? "AI Vision đang đọc chứng từ…" : "Chưa có dữ liệu trích xuất"}</p>
              <p className="max-w-sm text-xs text-muted-foreground">Hệ thống đọc Mã lô, Tên nguyên liệu, Số bao, Quy cách, NSX, HSD kèm độ tin cậy của từng ô. Kết quả gốc được lưu lại để đối soát.</p>
            </div>
          ) : (
            <div className="grid gap-4 px-5 pb-6 sm:grid-cols-2 sm:px-6">
              {fields.map((f) => {
                const low = !f.edited && f.confidence < CONFIDENCE_THRESHOLD;
                const veryLow = low && f.confidence < 0.7;
                const err = errors[f.key];
                return (
                  <div key={f.key} className="grid gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Label htmlFor={`f-${f.key}`}>{f.label}</Label>
                      {f.edited ? (
                        <Pill tone="info" dot={false}>Nhập tay</Pill>
                      ) : (
                        <Pill tone={veryLow ? "danger" : low ? "warning" : "success"} dot={false}>
                          AI {Math.round(f.confidence * 100)}%
                        </Pill>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        id={`f-${f.key}`}
                        type={f.kind === "date" ? "date" : "text"}
                        inputMode={f.kind === "number" ? "numeric" : undefined}
                        value={f.value}
                        disabled={locked}
                        onChange={(e) => update(f.key, e.target.value)}
                        aria-invalid={!!err}
                        className={cn("h-11 rounded-lg text-base", low && !f.confirmed && (veryLow ? "border-danger bg-danger/8" : "border-warning bg-warning/12"))}
                      />
                      {low && !f.confirmed && !locked && (
                        <Button variant="secondary" className="h-11" onClick={() => confirm(f.key)} aria-label={`Xác nhận ${f.label} đúng`}>
                          <Check /> Đúng
                        </Button>
                      )}
                    </div>
                    {err && <p className="text-xs text-danger-ink">{err}</p>}
                  </div>
                );
              })}
            </div>
          )}
        </Panel>
      </div>

      {/* Cột phải: thông tin phiên + lịch sử */}
      <div className="col-span-12 grid content-start gap-4 sm:gap-6 xl:col-span-4">
        <Panel>
          <PanelHead title="Thông tin phiên" />
          <div className="grid grid-cols-2 gap-4 px-5 pb-5 sm:px-6">
            <Field label="Mã phiên">KC-2612-005</Field>
            <Field label="Người kiểm">Nguyễn Văn Hải</Field>
            <Field label="Vận đơn">HPH-COSU6340021</Field>
            <Field label="Nhà cung cấp">Anqiu Lu&apos;an Pharma</Field>
            <Field label="Cảng">Hải Phòng · Cont. 02</Field>
            <Field label="Ảnh đã chụp">{photos.length}</Field>
          </div>
        </Panel>
        <Panel>
          <PanelHead title="Phiên gần đây" />
          <ul className="grid gap-3 px-5 pb-5 sm:px-6">
            {PORT_SESSIONS.map((s) => (
              <li key={s.id} className="grid gap-1.5 border-b pb-3 last:border-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">{s.id}</span>
                  <span className="text-xs text-muted-foreground tabular-nums">{s.lockedAt ? formatDateTime(s.lockedAt) : "—"}</span>
                </div>
                <p className="text-xs text-muted-foreground">{materialName(s.material)} · {s.declaredBags} bao</p>
                <Pill tone={s.status === "XAC_NHAN_LOP_2" ? "success" : s.status === "SAI_LECH" ? "danger" : "info"} className="w-fit">{PORT_STATUS[s.status]}</Pill>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      {/* Thanh hành động (05-screens-tablet T1): Quét QR NCC trái; Trích xuất (P) rồi Chốt phiên (C) ở cực phải */}
      <ActionBar
        secondary={
          fields &&
          !locked && (
            <Button variant="secondary" onClick={() => setScanOpen(true)}>
              <QrCode /> Quét QR NCC
            </Button>
          )
        }
        note={
          locked
            ? "Thông tin gốc đã khóa. Thủ kho xác nhận lớp 2 tại kho nhà máy."
            : !fields
              ? photos.length
                ? `Đã có ${photos.length} ảnh. Bấm trích xuất để AI đọc chứng từ.`
                : "Chụp ảnh chứng từ trước khi trích xuất."
              : pending
                ? `Còn ${pending} ô cần xác nhận.`
                : Object.keys(errors).length
                  ? "Sửa các lỗi kiểm tra trước khi chốt."
                  : "Dữ liệu hợp lệ, có thể chốt phiên."
        }
        primary={
          !fields ? (
            <Button size="lg" disabled={!photos.length || extracting} onClick={extract}>
              {extracting ? <Spinner /> : <ScanText />} Trích xuất bằng AI
            </Button>
          ) : (
            <Button size="lg" variant="confirm" disabled={!canLock} onClick={() => setConfirmOpen(true)}>
              <Lock /> Chốt phiên kiểm hàng
            </Button>
          )
        }
      />

      {/* Quét QR nhà cung cấp */}
      <Dialog open={scanOpen} onOpenChange={setScanOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Quét QR nhà cung cấp</DialogTitle>
            <DialogDescription>Đưa mã QR trên chứng từ nhà cung cấp vào khung. Không có mã thì nhập tay.</DialogDescription>
          </DialogHeader>
          <div className="relative grid aspect-video place-items-center overflow-hidden rounded-xl bg-foreground text-background">
            <div className="size-36 rounded-2xl border-2 border-background/80" />
            <span className="absolute inset-x-8 top-1/2 h-0.5 bg-danger" />
            <span className="absolute bottom-2 text-xs text-background/70">Khung camera (bản demo)</span>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="qr-manual">Nội dung mã quét được</Label>
            <Input id="qr-manual" className="h-11" placeholder="vd: AP-241128|PARA|40" value={scanText} onChange={(e) => setScanText(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setScanText("AP-241120|PARA|40")}>Mô phỏng quét</Button>
            <Button onClick={applyScan} disabled={!scanText.trim()}>Điền vào form</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Xác nhận chốt */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Chốt phiên lớp 1?</DialogTitle>
            <DialogDescription>Sau khi chốt, thông tin gốc bị khóa, không sửa được nữa. Mọi sai lệch về sau được xử lý bằng biên bản tại kho.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 rounded-xl bg-muted/60 p-4">
            <Field label="Nguyên liệu">{get("material")}</Field>
            <Field label="Mã lô NCC">{get("supplierLot")}</Field>
            <Field label="Số bao">{get("bags")}</Field>
            <Field label="Quy cách">{get("spec")}</Field>
            <Field label="NSX">{get("mfg") && formatDate(get("mfg"))}</Field>
            <Field label="HSD">{get("exp") && formatDate(get("exp"))}</Field>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>Kiểm tra lại</Button>
            <Button
              variant="confirm"
              onClick={() => {
                setLocked(true);
                setConfirmOpen(false);
                toast.success("Đã chốt phiên KC-2612-005. Chuyển Thủ kho xác nhận lớp 2.");
              }}
            >
              <Lock /> Chốt phiên kiểm hàng
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageBody>
  );
}
