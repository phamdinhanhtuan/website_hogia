'use client';
type Props = { qrCode: string; itemName: string; lotNo: string; expiresAt: string };
export function PrintLabel({ qrCode, itemName, lotNo, expiresAt }: Props) {
  return <div>
    <button className="rounded-lg bg-slate-800 px-4 py-3 text-white" onClick={() => window.print()}>In tem</button>
    <section className="label-print mt-4 border border-dashed border-slate-400 p-4">
      <strong>{itemName}</strong><p>Lô: {lotNo}</p><p>HSD: {expiresAt}</p><p className="font-mono">{qrCode}</p>
    </section>
    <style jsx global>{`@media print { @page { size: 60mm 40mm; margin: 2mm; } body * { visibility: hidden; } .label-print, .label-print * { visibility: visible; } .label-print { position: absolute; inset: 0 auto auto 0; width: 56mm; border: 0; } }`}</style>
  </div>;
}
