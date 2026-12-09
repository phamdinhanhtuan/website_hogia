import Link from 'next/link';
const tiles = [
  ['Tiếp nhận hàng', '/receiving', 'Ghi nhận phiếu nhập và trạng thái OCR'],
  ['Kho QR', '/warehouse', 'Tra cứu mã QR, lô và hạn sử dụng'],
  ['Sản xuất', '/production', 'Lệnh sản xuất và tiêu hao nguyên liệu'],
  ['Dashboard / UAT', '/dashboard', 'Cảnh báo và truy xuất nguồn gốc'],
];
export default function HomePage() {
  return <main className="mx-auto max-w-6xl p-6 md:p-10">
    <header className="mb-8 rounded-2xl bg-slate-900 p-8 text-white">
      <p className="text-sm uppercase tracking-widest text-sky-200">HOGIA • GSP / GMP</p>
      <h1 className="mt-2 text-3xl font-bold">Warehouse Management System</h1>
      <p className="mt-3 text-slate-300">Quản lý tiếp nhận, tồn kho, sản xuất và truy xuất.</p>
    </header>
    <section className="grid gap-4 sm:grid-cols-2">
      {tiles.map(([title, href, description]) => <Link key={href} href={href}
        className="rounded-xl border bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
        <h2 className="text-xl font-semibold">{title}</h2><p className="mt-2 text-slate-600">{description}</p>
      </Link>)}
    </section>
  </main>;
}
