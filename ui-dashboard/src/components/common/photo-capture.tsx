"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { Camera, FileImage, ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { compressImage, formatBytes, JPEG_QUALITY, MAX_EDGE } from "@/lib/image-compress";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";

export type CapturedPhoto = { id: string; url?: string; name: string; original: number; compressed: number; size: string };

type Props = {
  title: string;
  hint?: string;
  photos: CapturedPhoto[];
  onAdd: (photos: CapturedPhoto[]) => void;
  onRemove: (id: string) => void;
  disabled?: boolean;
  className?: string;
};

/**
 * Nhóm ảnh chụp từ camera Tablet (WBS 2.1): nén trên máy (≤ 1920px, JPEG 0.8) trước khi upload Presigned URL.
 * Dùng chung cho Kiểm hàng cảng (2.1) và Biên bản sai lệch (2.4 — BR-RCV-07 bắt buộc kèm ảnh).
 */
export function PhotoCaptureGroup({ title, hint, photos, onAdd, onRemove, disabled, className }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const capture = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      const next: CapturedPhoto[] = [];
      for (const file of Array.from(files)) {
        const { blob, width, height } = await compressImage(file);
        next.push({ id: crypto.randomUUID(), url: URL.createObjectURL(blob), name: file.name, original: file.size, compressed: blob.size, size: `${width}×${height}` });
      }
      onAdd(next);
      toast.success(`Đã nén ${next.length} ảnh (tối đa ${MAX_EDGE}px, JPEG ${JPEG_QUALITY})`);
    } catch {
      toast.error("Không đọc được ảnh. Hãy chụp lại.");
    } finally {
      setBusy(false);
    }
  };

  const open = () => input.current?.click();

  return (
    <div className={cn("rounded-xl border border-dashed p-3", className)}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium">{title}</p>
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </div>
        <input
          ref={input}
          type="file"
          accept="image/*"
          capture="environment"
          multiple
          hidden
          aria-label={`Chụp ảnh ${title}`}
          onChange={(e) => {
            void capture(e.target.files);
            e.target.value = "";
          }}
        />
        <Button size="lg" variant="secondary" className="h-11 px-4" disabled={disabled || busy} onClick={open}>
          {busy ? <Spinner /> : <Camera />} Chụp
        </Button>
      </div>
      {photos.length ? (
        <ul className="grid grid-cols-3 gap-2">
          {photos.map((p) => (
            <li key={p.id} className="group relative aspect-[4/3] overflow-hidden rounded-lg bg-muted">
              {p.url ? (
                // Ảnh là blob URL cục bộ sau khi nén — next/image không áp dụng được.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.url} alt={p.name} className="size-full object-cover" />
              ) : (
                <span className="grid size-full place-items-center text-muted-foreground"><FileImage className="size-5" /></span>
              )}
              <span className="absolute inset-x-0 bottom-0 bg-foreground/70 px-1.5 py-0.5 text-xs text-background tabular-nums">
                {formatBytes(p.original)} còn {formatBytes(p.compressed)}
              </span>
              {!disabled && (
                <button type="button" aria-label={`Xóa ảnh ${p.name}`} onClick={() => onRemove(p.id)} className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-background/90 opacity-0 shadow group-hover:opacity-100 focus:opacity-100">
                  <X className="size-3.5" />
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <button type="button" disabled={disabled || busy} onClick={open} className="grid h-20 w-full place-items-center rounded-lg bg-muted/50 text-xs text-muted-foreground hover:bg-muted">
          <span className="flex items-center gap-1.5"><ImagePlus className="size-4" /> Chưa có ảnh</span>
        </button>
      )}
    </div>
  );
}
