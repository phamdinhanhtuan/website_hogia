import { cn } from "@/lib/utils";

/**
 * Hình QR minh họa cho bản giao diện (21×21 module, có 3 ô định vị).
 * KHÔNG quét được — bản thật dùng thư viện sinh QR (vd `qrcode`) ở backend/in tem.
 * Sinh tất định từ chuỗi mã để mỗi bao có hình khác nhau mà không thêm thư viện.
 */
const N = 21;

function seeded(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return ((h >>> 0) % 1000) / 1000;
  };
}

function isFinder(x: number, y: number) {
  const inBox = (ox: number, oy: number) => x >= ox && x < ox + 7 && y >= oy && y < oy + 7;
  return inBox(0, 0) || inBox(N - 7, 0) || inBox(0, N - 7);
}

export function PseudoQr({ value, className, title }: { value: string; className?: string; title?: string }) {
  const rand = seeded(value);
  const cells: { x: number; y: number }[] = [];
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (isFinder(x, y)) continue;
      if ((x === 7 || y === 7 || x === N - 8 || y === N - 8) && (x < 8 || y < 8) && !(x >= 8 && y >= 8)) continue;
      if (rand() > 0.52) cells.push({ x, y });
    }
  }
  const finder = (ox: number, oy: number) => (
    <g key={`${ox}-${oy}`}>
      <rect x={ox} y={oy} width={7} height={7} fill="currentColor" />
      <rect x={ox + 1} y={oy + 1} width={5} height={5} fill="var(--background)" />
      <rect x={ox + 2} y={oy + 2} width={3} height={3} fill="currentColor" />
    </g>
  );
  return (
    <svg viewBox={`-1 -1 ${N + 2} ${N + 2}`} className={cn("block bg-background text-foreground", className)} role="img" aria-label={title ?? `Mã QR ${value}`} shapeRendering="crispEdges">
      {finder(0, 0)}
      {finder(N - 7, 0)}
      {finder(0, N - 7)}
      {cells.map((c) => (
        <rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width={1} height={1} fill="currentColor" />
      ))}
    </svg>
  );
}
