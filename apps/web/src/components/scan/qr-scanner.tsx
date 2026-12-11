'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, SwitchCamera } from 'lucide-react';
import type { IScannerControls } from '@zxing/browser';
import { Button } from '@/components/shared/button';
import { useSession } from '@/features/auth/use-session';
import { cn } from '@/lib/cn';

type CamState = 'idle' | 'starting' | 'running' | 'denied' | 'unavailable';

/**
 * Khung quét QR bằng camera Tablet — thư viện chuẩn @zxing/browser (WBS §2: "html5-qrcode hoặc
 * @zxing/browser", chạy trên HTTPS hoặc localhost). Quét liên tục; cùng một mã chỉ báo lại sau 2 giây.
 * Nút đổi camera ở góc trên phải khung (04-button-placement §1.3). Không có camera → vẫn dùng "Nhập tay".
 * Phiên bị khóa / không còn hiệu lực → tắt camera, không nhận mã (thao tác phải gắn đúng người — BR-AUTH-03).
 */
export function QrScanner({ onScan, className }: { onScan: (code: string) => void; className?: string }) {
  const { status } = useSession();
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const lastRef = useRef<{ code: string; at: number }>({ code: '', at: 0 });
  const onScanRef = useRef(onScan);
  const [state, setState] = useState<CamState>('idle');
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  /** null = để trình duyệt chọn camera sau (facingMode environment) — nhãn thiết bị chỉ có sau khi được cấp quyền */
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [active, setActive] = useState(false);
  const paused = status !== 'active';

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    if (!active || paused) return;
    let cancelled = false;
    (async () => {
      setState('starting');
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          setState('unavailable');
          return;
        }
        const { BrowserQRCodeReader } = await import('@zxing/browser');
        const reader = new BrowserQRCodeReader();
        const onResult = (result: { getText(): string } | undefined) => {
          if (!result) return;
          const code = result.getText();
          const now = Date.now();
          if (code === lastRef.current.code && now - lastRef.current.at < 2000) return;
          lastRef.current = { code, at: now };
          onScanRef.current(code);
        };
        const controls = deviceId
          ? await reader.decodeFromVideoDevice(deviceId, videoRef.current!, onResult)
          : await reader.decodeFromConstraints({ video: { facingMode: { ideal: 'environment' } } }, videoRef.current!, onResult);
        if (cancelled) {
          controls.stop();
          return;
        }
        controlsRef.current = controls;
        setState('running');
        // Đã có quyền camera → liệt kê để cho phép đổi camera
        const list = await BrowserQRCodeReader.listVideoInputDevices();
        if (!cancelled) setDevices(list);
      } catch (e) {
        if (!cancelled) setState(e instanceof DOMException && e.name === 'NotAllowedError' ? 'denied' : 'unavailable');
      }
    })();
    return () => {
      cancelled = true;
      controlsRef.current?.stop();
      controlsRef.current = null;
    };
  }, [active, paused, deviceId]);

  /** Sang camera kế tiếp so với camera ĐANG chạy (đọc từ luồng video, không đoán theo chỉ số). */
  function switchCamera() {
    const stream = videoRef.current?.srcObject;
    const current = stream instanceof MediaStream ? stream.getVideoTracks()[0]?.getSettings().deviceId : undefined;
    const idx = devices.findIndex((d) => d.deviceId === current);
    setDeviceId(devices[(idx + 1) % devices.length].deviceId);
  }

  const running = state === 'running' && !paused;
  return (
    <div className={cn('relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-lg bg-text', className)}>
      <video ref={videoRef} muted playsInline className={cn('absolute inset-0 size-full object-cover', !running && 'invisible')} />
      {running && (
        <>
          <div aria-hidden className="relative size-[55%] max-h-[70%] rounded-lg border-4 border-text-inverse/90" />
          <p className="relative mt-3 rounded-sm bg-text/60 px-3 py-1 text-label text-text-inverse">Đưa mã QR vào khung</p>
          {devices.length > 1 && (
            <button
              type="button"
              aria-label="Đổi camera"
              onClick={switchCamera}
              className="absolute top-3 right-3 grid min-h-touch min-w-touch place-items-center rounded-full bg-text/60 text-text-inverse"
            >
              <SwitchCamera aria-hidden className="size-6" />
            </button>
          )}
        </>
      )}
      {!running && (
        <div className="relative flex max-w-[80%] flex-col items-center gap-3 text-center text-text-inverse">
          {state === 'denied' || state === 'unavailable' ? <CameraOff aria-hidden className="size-10" /> : <Camera aria-hidden className="size-10" />}
          <p className="text-body">
            {paused
              ? 'Tạm dừng quét — phiên làm việc đang khóa.'
              : state === 'denied'
                ? 'Trình duyệt chưa được cấp quyền camera. Cho phép camera trong cài đặt trình duyệt hoặc dùng “Nhập tay”.'
                : state === 'unavailable'
                  ? 'Không tìm thấy camera (cần HTTPS hoặc localhost). Dùng “Nhập tay”.'
                  : state === 'starting'
                    ? 'Đang mở camera…'
                    : 'Bật camera để quét mã QR trên bao.'}
          </p>
          {state === 'idle' && !paused && (
            <Button variant="primary" icon={Camera} onClick={() => setActive(true)}>
              Bật camera
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
