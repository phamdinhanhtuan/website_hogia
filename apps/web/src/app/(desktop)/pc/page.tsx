'use client';

import { useEffect, useState } from 'react';
import { CalendarClock, Clock, FileText, PackageX, Weight, type LucideIcon } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Alert } from '@/components/feedback/alert';
import { EmptyState, ErrorState } from '@/components/feedback/state-panels';
import { LoadingRegion, Skeleton } from '@/components/feedback/skeleton';
import { BagStatusBadge, LotStatusBadge } from '@/components/shared/status-badge';
import { ALERT_LEVEL, AlertLevelLabel } from '@/components/tables/alert-level';
import { useSession } from '@/features/auth/use-session';
import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/format';
import { formatWeight } from '@/lib/weight';
import { ApiError } from '@/services/api-client';
import { getInventorySummary, type DemoScenario } from '@/services/inventory.service';
import { materialLotsFrom } from '@/features/inventory/inventory-model';
import { useDemoDb } from '@/mocks/demo-db';
import Link from 'next/link';
import { buttonClasses } from '@/components/shared/button';
import { BagStatus, type AlertLevel, type InventorySummary } from '@/types/inventory';

type LoadState =
  | { status: 'loading' }
  | { status: 'success'; data: InventorySummary }
  | { status: 'error'; message: string; notImplemented: boolean };

function readScenario(): DemoScenario {
  const v = new URLSearchParams(window.location.search).get('demo');
  return v === 'empty' || v === 'error' ? v : 'normal';
}

function Kpi({ label, value, hint, icon: Icon, level }: { label: string; value: string; hint: string; icon: LucideIcon; level?: AlertLevel }) {
  return (
    <div className={cn('rounded-lg border border-border bg-surface p-4 shadow-card', level && 'border-l-4', level && ALERT_LEVEL[level].bar)}>
      <div className="flex items-center gap-2 text-text-muted">
        <Icon aria-hidden className={cn('size-5', level ? ALERT_LEVEL[level].iconClass : 'text-primary-600')} />
        {label}
      </div>
      <p className="mt-2 text-display">{value}</p>
      <p className="mt-1 text-caption text-text-muted">{hint}</p>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <LoadingRegion label="Đang tải tổng quan tồn kho">
      <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2 desktop:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[124px]" />
        ))}
      </div>
      <Skeleton className="mt-6 h-10" />
      {[0, 1, 2, 3, 4].map((i) => (
        <Skeleton key={i} className="mt-2 h-12" />
      ))}
    </LoadingRegion>
  );
}

export default function PcHome() {
  const { mode } = useSession();
  const db = useDemoDb();
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    getInventorySummary(mode, readScenario(), materialLotsFrom(db))
      .then((data) => alive && setState({ status: 'success', data }))
      .catch((e: unknown) => {
        if (!alive) return;
        setState({
          status: 'error',
          message: e instanceof Error ? e.message : 'Không rõ lỗi',
          notImplemented: e instanceof ApiError && e.code === 'NOT_IMPLEMENTED',
        });
      });
    return () => {
      alive = false;
    };
  }, [mode, attempt, db]);

  const retry = () => {
    setState({ status: 'loading' });
    setAttempt((a) => a + 1);
  };

  return (
    <>
      <PageHeader
        title="Tổng quan tồn kho"
        description={
          state.status === 'success'
            ? `Tồn vật lý tính tại ngày ${formatDate(state.data.asOfDate)} · cảnh báo 3 mức (BR-DSH-01)`
            : 'Tồn vật lý và cảnh báo 3 mức (BR-DSH-01)'
        }
        actions={
          <Link href="/pc/ton-kho" className={buttonClasses('secondary', 'md')}>
            <FileText aria-hidden className="size-5 shrink-0" />
            <span className="min-w-0 truncate">Xem bảng tồn đầy đủ & xuất CSV</span>
          </Link>
        }
      />

      {state.status === 'loading' && <DashboardSkeleton />}

      {state.status === 'error' &&
        (state.notImplemented ? (
          <Alert tone="info" title="Chức năng chưa có API">
            {state.message}
          </Alert>
        ) : (
          <ErrorState message={state.message} onRetry={retry} />
        ))}

      {state.status === 'success' && state.data.attention.length === 0 && state.data.totalRemainingG === 0 && (
        <EmptyState icon={PackageX} title="Kho chưa có lô nguyên liệu" description="Lô sẽ xuất hiện sau khi Thủ kho xác nhận nhập kho lớp 2." />
      )}

      {state.status === 'success' && (state.data.attention.length > 0 || state.data.totalRemainingG > 0) && (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2 desktop:grid-cols-4">
            <Kpi label="Tổng tồn vật lý" value={formatWeight(state.data.totalRemainingG)} hint="Cộng theo số nguyên gram" icon={Weight} />
            <Kpi label="Lô cận hạn" value={String(state.data.nearExpiryLots)} hint="HSD còn < 90 ngày (BR-JOB-02)" icon={CalendarClock} level="orange" />
            <Kpi label="Lô quá hạn" value={String(state.data.expiredLots)} hint="Đã khóa xuất (BR-JOB-01)" icon={PackageX} level="red" />
            <Kpi label="Chờ QC > 7 ngày" value={String(state.data.qcOverdueLots)} hint="Lô biệt trữ quá hạn chờ (BR-JOB-03)" icon={Clock} level="orange" />
          </div>

          <section className="overflow-hidden rounded-lg border border-border bg-surface shadow-card">
            <div className="flex items-center gap-2 border-b border-border px-4 py-3">
              <h2 id="attention-lots-title" className="text-h2">Lô cần chú ý</h2>
              <span className="text-text-muted">({state.data.attention.length})</span>
            </div>
            {state.data.attention.length === 0 ? (
              <EmptyState title="Không có lô cần chú ý" className="m-4" />
            ) : (
              <div className="overflow-x-auto" tabIndex={0} role="region" aria-labelledby="attention-lots-title">
                {/* Vùng cuộn ngang trên màn hẹp: focus được để cuộn bằng bàn phím (WCAG 2.1.1). */}
                <table className="w-full border-collapse text-left">
                  <thead className="bg-surface-muted">
                    <tr className="h-10">
                      <th scope="col" className="px-4 font-semibold">Mã lô</th>
                      <th scope="col" className="px-4 font-semibold">Nguyên liệu</th>
                      <th scope="col" className="px-4 text-right font-semibold">Tồn còn</th>
                      <th scope="col" className="px-4 font-semibold">HSD</th>
                      <th scope="col" className="px-4 font-semibold">Trạng thái</th>
                      <th scope="col" className="px-4 font-semibold">Cảnh báo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.data.attention.map(({ lot, level, reason }) => (
                      <tr key={`${lot.lotCode}-${reason}`} className={cn('border-t border-border border-l-4 hover:bg-primary-50', ALERT_LEVEL[level].bar)}>
                        <td className="px-4 py-2 font-mono font-semibold whitespace-nowrap">{lot.lotCode}</td>
                        <td className="px-4 py-2">
                          <span className="block">{lot.materialName}</span>
                          <span className="block text-caption text-text-muted">
                            {lot.bagCount} bao · {lot.packagingSpec} · {lot.supplier}
                          </span>
                        </td>
                        <td className="tabular px-4 py-2 text-right whitespace-nowrap">{formatWeight(lot.remainingG)}</td>
                        <td className="tabular px-4 py-2 whitespace-nowrap">{formatDate(lot.expDate)}</td>
                        <td className="px-4 py-2">
                          {/* Lô quá hạn: bao đã EXPIRED (BR-JOB-01) — không hiện "Đạt" gây hiểu nhầm */}
                          {lot.expired ? <BagStatusBadge status={BagStatus.EXPIRED} /> : <LotStatusBadge status={lot.status} />}
                        </td>
                        <td className="px-4 py-2">
                          <AlertLevelLabel level={level} reason={reason} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          <p className="text-caption text-text-muted">
            Mức cảnh báo theo đề xuất DOCX §10 (Đỏ: hết hạn/QC Không đạt · Cam: HSD &lt; 30 ngày · Vàng: HSD &lt; 90 ngày hoặc chờ QC &gt; 7 ngày) — PROPOSED, chờ Bên đặt hàng chốt (OPEN_QUESTIONS Q-DSH-01).
          </p>
        </div>
      )}
    </>
  );
}
