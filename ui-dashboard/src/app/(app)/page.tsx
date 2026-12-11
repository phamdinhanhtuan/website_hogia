import Link from "next/link";
import { ArrowRight, Download, OctagonAlert, Timer, TriangleAlert, Warehouse } from "lucide-react";
import { LinkButton } from "@/components/common/link-button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { PageBody, PageHeader, Panel, PanelHead, StatCard } from "@/components/common/page";
import { AlertBadge, LotStatusBadge } from "@/components/common/status";
import { FlowChart, StatusDonut, type DonutSlice } from "@/components/dashboard/charts";
import { ALERT_LEVEL, AUDIT_ACTION, AUDIT_LOG, LOTS, MATERIALS, bagsOf, lotAlert, materialName } from "@/lib/mock-data";
import { formatWeight } from "@/lib/weight";
import { formatDate, formatDateTime } from "@/lib/dates";

export const metadata = { title: "Dashboard tồn kho" };

const toKg = (g: number) => Math.round(g / 1000);

export default function DashboardPage() {
  const withAlert = LOTS.map((lot) => ({ lot, ...lotAlert(lot) }));
  const count = (lv: "DO" | "CAM" | "VANG") => withAlert.filter((x) => x.level === lv).length;
  const totalG = LOTS.reduce((s, l) => s + l.remaining, 0);
  const usableG = LOTS.filter((l) => l.status === "DAT").reduce((s, l) => s + l.remaining, 0);
  const bagsLeft = LOTS.flatMap(bagsOf).filter((b) => b.status !== "CONSUMED").length;
  const attention = withAlert
    .filter((x) => x.level)
    .sort((a, b) => ["DO", "CAM", "VANG"].indexOf(a.level!) - ["DO", "CAM", "VANG"].indexOf(b.level!));

  const byStatus = (pred: (s: (typeof LOTS)[number]["status"]) => boolean) =>
    toKg(LOTS.filter((l) => pred(l.status)).reduce((s, l) => s + l.remaining, 0));
  const donut: DonutSlice[] = [
    { key: "dat", label: "QC Đạt, xuất được", kg: byStatus((s) => s === "DAT"), color: "var(--success)" },
    { key: "biettru", label: "Biệt trữ / chờ duyệt", kg: byStatus((s) => s === "BIET_TRU" || s === "CHO_DUYET"), color: "var(--warning)" },
    { key: "khoa", label: "Khóa (Không đạt / hết hạn)", kg: byStatus((s) => s === "KHONG_DAT" || s === "HET_HAN"), color: "var(--danger)" },
  ];

  const perMaterial = MATERIALS.map((m) => {
    const lots = LOTS.filter((l) => l.material === m.code);
    const total = lots.reduce((s, l) => s + l.remaining, 0);
    const usable = lots.filter((l) => l.status === "DAT").reduce((s, l) => s + l.remaining, 0);
    return { ...m, total, usable };
  }).sort((a, b) => b.total - a.total);
  const maxTotal = Math.max(...perMaterial.map((m) => m.total));

  return (
    <PageBody>
      <PageHeader
        title="Dashboard tồn kho vật lý"
        actions={
          <LinkButton href="/quan-tri/api" variant="outline" className="rounded-xl">
            <Download /> Xuất Excel/CSV
          </LinkButton>
        }
      />

      {/* Hàng thống kê: thẻ lớn + 3 mức cảnh báo */}
      <div className="col-span-12 xl:col-span-6">
        {/* Khối nền tối + số lớn chữ mảnh: kiểu hero của Muro */}
        <Panel className="relative h-full overflow-hidden border-transparent bg-hero text-hero-foreground">
          <div className="flex h-full flex-col justify-between gap-8 p-5 sm:p-6">
            <div>
              <p className="text-lg font-medium">Tồn kho vật lý</p>
              <p className="text-xs text-hero-foreground/60">{LOTS.length} lô · {bagsLeft} bao còn hàng · 6 nguyên liệu</p>
            </div>
            <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
              <div>
                <p className="text-xs text-hero-foreground/60">Tổng khối lượng</p>
                <p className="text-4xl font-normal tracking-[-0.04em] tabular-nums sm:text-5xl xl:text-4xl 2xl:text-5xl">{formatWeight(totalG)}</p>
              </div>
              <Separator orientation="vertical" className="hidden h-14 bg-hero-foreground/15 sm:block" />
              <div>
                <p className="flex items-center gap-1.5 text-xs text-hero-foreground/60">
                  <span aria-hidden className="size-1.5 rounded-full bg-success" /> Sẵn sàng xuất (Tem Xanh)
                </p>
                <p className="text-4xl font-normal tracking-[-0.04em] tabular-nums sm:text-5xl xl:text-4xl 2xl:text-5xl">{formatWeight(usableG)}</p>
              </div>
            </div>
          </div>
          <Warehouse aria-hidden className="pointer-events-none absolute -right-6 -bottom-8 hidden size-44 text-hero-foreground/[0.06] sm:block" strokeWidth={1} />
        </Panel>
      </div>
      <div className="col-span-12 sm:col-span-4 xl:col-span-2">
        <StatCard title="Mức Đỏ" value={count("DO")} unit="lô" icon={OctagonAlert} tone="danger" hint={ALERT_LEVEL.DO.rule} />
      </div>
      <div className="col-span-12 sm:col-span-4 xl:col-span-2">
        <StatCard title="Mức Cam" value={count("CAM")} unit="lô" icon={TriangleAlert} tone="caution" hint={ALERT_LEVEL.CAM.rule} />
      </div>
      <div className="col-span-12 sm:col-span-4 xl:col-span-2">
        <StatCard title="Mức Vàng" value={count("VANG")} unit="lô" icon={Timer} tone="warning" hint={ALERT_LEVEL.VANG.rule} />
      </div>

      {/* Biểu đồ */}
      <div className="col-span-12 xl:col-span-8">
        <Panel className="h-full">
          <PanelHead title="Nhập – xuất theo tuần" description="8 tuần gần nhất · khối lượng vật lý (kg)" />
          <div className="px-3 pb-5 sm:px-5">
            <FlowChart />
          </div>
        </Panel>
      </div>
      <div className="col-span-12 xl:col-span-4">
        <Panel className="h-full">
          <PanelHead title="Trạng thái tồn" description="Theo khối lượng (kg)" />
          <div className="px-5 pb-5">
            <StatusDonut data={donut} totalLabel="kg trong kho" />
            <ul className="mt-4 grid gap-2.5">
              {donut.map((d) => (
                <li key={d.key} className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full" style={{ background: d.color }} />
                    {d.label}
                  </span>
                  <span className="font-medium tabular-nums">{d.kg.toLocaleString("vi-VN")} kg</span>
                </li>
              ))}
            </ul>
          </div>
        </Panel>
      </div>

      {/* Lô cần chú ý */}
      <div className="col-span-12 xl:col-span-8">
        <Panel className="h-full">
          <PanelHead
            title="Lô cần chú ý"
            description="Phân loại tự động bởi tác vụ 00:00 hằng ngày"
            action={
              <LinkButton href="/kho/canh-bao" variant="outline" size="sm" className="rounded-lg">
                Xem tất cả <ArrowRight />
              </LinkButton>
            }
          />
          <div className="overflow-x-auto px-2 pb-3">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Lô / Nguyên liệu</TableHead>
                  <TableHead>HSD</TableHead>
                  <TableHead>Lý do</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead className="pr-4 text-right">Mức</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attention.map(({ lot, level, reason }) => (
                  <TableRow key={lot.code}>
                    <TableCell className="pl-4">
                      <p className="font-medium">{lot.code}</p>
                      <p className="text-xs text-muted-foreground">{materialName(lot.material)} · {formatWeight(lot.remaining)}</p>
                    </TableCell>
                    <TableCell className="tabular-nums">{formatDate(lot.exp)}</TableCell>
                    <TableCell className="text-muted-foreground">{reason}</TableCell>
                    <TableCell><LotStatusBadge status={lot.status} /></TableCell>
                    <TableCell className="pr-4 text-right"><AlertBadge level={level} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Panel>
      </div>

      {/* Tồn theo nguyên liệu + hoạt động */}
      <div className="col-span-12 grid gap-4 sm:gap-6 xl:col-span-4">
        <Panel>
          <PanelHead title="Tồn theo nguyên liệu" description="Phần đậm = đã QC Đạt" />
          <ul className="grid gap-4 px-5 pb-5 sm:px-6">
            {perMaterial.map((m) => (
              <li key={m.code} className="grid gap-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{m.name}</span>
                  <span className="tabular-nums text-muted-foreground">{formatWeight(m.total)}</span>
                </div>
                <Progress value={(m.usable / maxTotal) * 100} className="**:data-[slot=progress-track]:h-2 **:data-[slot=progress-track]:bg-muted" aria-label={`${m.name}: ${formatWeight(m.usable)} sẵn sàng`} />
              </li>
            ))}
          </ul>
        </Panel>
        <Panel>
          <PanelHead
            title="Hoạt động gần đây"
            action={
              <Link href="/quan-tri/nhat-ky" className="text-xs font-medium text-muted-foreground hover:text-foreground">
                Xem nhật ký
              </Link>
            }
          />
          <ol className="grid gap-4 px-5 pb-5 sm:px-6">
            {AUDIT_LOG.slice(0, 5).map((a) => (
              <li key={a.id} className="relative grid gap-0.5 border-l pl-4">
                <span className="absolute top-1.5 -left-[4.5px] size-2 rounded-full bg-brand ring-2 ring-card" />
                <p className="text-sm"><span className="font-medium">{a.user}</span> · {AUDIT_ACTION[a.action].toLowerCase()} {a.entity}</p>
                <p className="text-xs text-muted-foreground tabular-nums">{formatDateTime(a.at)}</p>
              </li>
            ))}
          </ol>
        </Panel>
      </div>
    </PageBody>
  );
}
