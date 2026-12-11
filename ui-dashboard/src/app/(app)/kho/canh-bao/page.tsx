import { CalendarClock, Clock3, OctagonAlert, TimerReset } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageBody, PageHeader, Panel, PanelHead, StatCard } from "@/components/common/page";
import { AlertBadge, LotStatusBadge, Pill } from "@/components/common/status";
import { CRON_RUNS, LOTS, lotAlert, materialName, type Lot } from "@/lib/mock-data";
import { DEMO_TODAY, daysBetween, daysUntil, formatDate } from "@/lib/dates";
import { formatWeight } from "@/lib/weight";

export const metadata = { title: "Cảnh báo hạn dùng" };

function LotTable({ lots, extra }: { lots: Lot[]; extra: (l: Lot) => React.ReactNode }) {
  if (!lots.length) return <p className="px-6 pb-6 text-sm text-muted-foreground">Không có lô nào.</p>;
  return (
    <div className="overflow-x-auto px-2 pb-3">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">Lô</TableHead>
            <TableHead>Nguyên liệu</TableHead>
            <TableHead>HSD</TableHead>
            <TableHead>Tồn</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead className="pr-4 text-right">Chi tiết</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {lots.map((l) => (
            <TableRow key={l.code}>
              <TableCell className="pl-4 font-medium">{l.code}</TableCell>
              <TableCell>{materialName(l.material)}</TableCell>
              <TableCell className="tabular-nums">{formatDate(l.exp)}</TableCell>
              <TableCell className="tabular-nums">{formatWeight(l.remaining)}</TableCell>
              <TableCell><LotStatusBadge status={l.status} /></TableCell>
              <TableCell className="pr-4 text-right">{extra(l)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default function ExpiryAlertsPage() {
  const expired = LOTS.filter((l) => l.status === "HET_HAN" || daysUntil(l.exp) <= 0);
  const near = LOTS.filter((l) => !expired.includes(l) && daysUntil(l.exp) < 90).sort((a, b) => a.exp.localeCompare(b.exp));
  const qcLate = LOTS.filter((l) => l.status === "BIET_TRU" && l.qcSince && daysBetween(l.qcSince, DEMO_TODAY) > 7);

  return (
    <PageBody>
      <PageHeader
        title="Cảnh báo hạn dùng & QC"
      />
      <div className="col-span-12 sm:col-span-6 xl:col-span-3">
        <StatCard title="Đã hết hạn, khóa xuất" value={expired.length} unit="lô" icon={OctagonAlert} tone="danger" />
      </div>
      <div className="col-span-12 sm:col-span-6 xl:col-span-3">
        <StatCard title="Cận hạn < 90 ngày" value={near.length} unit="lô" icon={CalendarClock} tone="caution" />
      </div>
      <div className="col-span-12 sm:col-span-6 xl:col-span-3">
        <StatCard title="Chờ QC > 7 ngày" value={qcLate.length} unit="lô" icon={Clock3} tone="warning" />
      </div>
      <div className="col-span-12 sm:col-span-6 xl:col-span-3">
        <StatCard title="Lần chạy gần nhất" value="00:00" icon={TimerReset} tone="success" hint="11/12/2026, chạy thành công trong 1,8 giây" />
      </div>

      <div className="col-span-12">
        <Panel>
          <PanelHead title="Đã hết hạn" description="Toàn bộ bao của lô bị khóa xuất" />
          <LotTable lots={expired} extra={(l) => <Pill tone="danger">Quá hạn {-daysUntil(l.exp)} ngày</Pill>} />
        </Panel>
      </div>
      <div className="col-span-12 xl:col-span-7">
        <Panel className="h-full">
          <PanelHead title="Cận hạn sử dụng" description="Đỏ: đã hết hạn. Cam: còn dưới 30 ngày. Vàng: còn dưới 90 ngày." />
          <LotTable lots={near} extra={(l) => <span className="inline-flex items-center gap-2"><span className="text-xs text-muted-foreground tabular-nums">còn {daysUntil(l.exp)} ngày</span><AlertBadge level={lotAlert(l).level} /></span>} />
        </Panel>
      </div>
      <div className="col-span-12 xl:col-span-5">
        <Panel className="h-full">
          <PanelHead title="Chờ kết quả QC quá 7 ngày" />
          <LotTable lots={qcLate} extra={(l) => <Pill tone="warning">{daysBetween(l.qcSince!, DEMO_TODAY)} ngày</Pill>} />
        </Panel>
      </div>
      <div className="col-span-12">
        <Panel>
          <PanelHead title="Lịch sử kiểm tra hạn dùng lúc 00:00" />
          <div className="overflow-x-auto px-2 pb-3">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Thời điểm</TableHead>
                  <TableHead>Thời gian chạy</TableHead>
                  <TableHead>Gắn cờ hết hạn</TableHead>
                  <TableHead>Cận hạn</TableHead>
                  <TableHead>QC quá 7 ngày</TableHead>
                  <TableHead className="pr-4 text-right">Kết quả</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {CRON_RUNS.map((r) => (
                  <TableRow key={r.at}>
                    <TableCell className="pl-4 tabular-nums">{r.at}</TableCell>
                    <TableCell>{r.took}</TableCell>
                    <TableCell className="tabular-nums">{r.expired}</TableCell>
                    <TableCell className="tabular-nums">{r.near}</TableCell>
                    <TableCell className="tabular-nums">{r.qc}</TableCell>
                    <TableCell className="pr-4 text-right"><Pill tone="success">Thành công</Pill></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Panel>
      </div>
    </PageBody>
  );
}
