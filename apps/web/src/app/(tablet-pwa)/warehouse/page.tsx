'use client';
import { useState } from 'react';
export default function TabletWarehousePage() {
  const [qr, setQr] = useState('');
  return <main className="mx-auto max-w-xl p-5">
    <h1 className="text-3xl font-bold">Tra cứu kho</h1>
    <label className="mt-8 block text-lg font-semibold" htmlFor="qr">Mã QR / mã bao</label>
    <input id="qr" value={qr} onChange={e => setQr(e.target.value)} className="mt-2 w-full rounded-xl border p-5 text-xl" placeholder="Quét hoặc nhập mã..." />
    <button className="mt-4 min-h-16 w-full rounded-xl bg-blue-700 text-xl font-bold text-white" onClick={() => location.href = `/warehouse?qr=${encodeURIComponent(qr)}`}>Tra cứu</button>
  </main>;
}
