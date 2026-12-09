'use client';
import { useEffect, useRef } from 'react';
type Props = { onScan: (value: string) => void };
export function QrScanner({ onScan }: Props) {
  const elementId = useRef(`qr-reader-${Math.random().toString(36).slice(2)}`);
  const callback = useRef(onScan);
  useEffect(() => { callback.current = onScan; }, [onScan]);
  useEffect(() => {
    let scanner: any;
    let cancelled = false;
    import('html5-qrcode').then(({ Html5Qrcode }) => {
      if (cancelled) return;
      scanner = new Html5Qrcode(elementId.current);
      scanner.start({ facingMode: 'environment' }, { fps: 10, qrbox: { width: 240, height: 240 } },
        (decoded: string) => callback.current(decoded), () => undefined).catch(console.error);
    });
    return () => { cancelled = true; if (scanner?.isScanning) scanner.stop().catch(() => undefined); };
  }, []);
  return <div id={elementId.current} className="w-full overflow-hidden rounded-xl" />;
}
