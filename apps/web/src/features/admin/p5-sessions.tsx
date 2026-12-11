'use client';

import { useState } from 'react';
import { MonitorX } from 'lucide-react';
import { DataTable, type Column } from '@/components/data/data-table';
import { ConfirmDialog } from '@/components/feedback/dialog';
import { EmptyState } from '@/components/feedback/state-panels';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/shared/button';
import { closeDemoSession } from '@/features/auth/session-store';
import { useActor } from '@/features/demo/use-actor';
import { IDLE_TIMEOUT_MS } from '@/lib/config';
import { formatDateTime } from '@/lib/format';
import { ROLE_INFO } from '@/lib/roles';
import { notify } from '@/lib/toast';
import { findDemoAccount } from '@/mocks/demo-accounts';
import { demoAdmin } from '@/mocks/demo-db';
import { useDemoSessions } from './session-list';

type Row = { username: string; lastActivity: number };

/** P5 — Phiên làm việc: xem & đóng phiên (BR-AUTH-02/03). Đóng phiên → tab đang dùng tài khoản đó bị đóng ngay. */
export function P5Sessions() {
  const actor = useActor();
  const rows = useDemoSessions();
  const [target, setTarget] = useState<Row | null>(null);

  const columns: Column<Row>[] = [
    { key: 'u', header: 'Tài khoản', cell: (r) => <span className="font-mono">{r.username}</span>, sortValue: (r) => r.username },
    { key: 'n', header: 'Họ tên', cell: (r) => findDemoAccount(r.username)?.fullName ?? '—' },
    { key: 'r', header: 'Vai trò', cell: (r) => (findDemoAccount(r.username)?.roles ?? []).map((x) => ROLE_INFO[x].label).join(', ') },
    { key: 'a', header: 'Thao tác gần nhất', cell: (r) => <span className="tabular whitespace-nowrap">{formatDateTime(new Date(r.lastActivity).toISOString())}</span>, sortValue: (r) => r.lastActivity },
    {
      key: 's',
      header: 'Trạng thái',
      cell: (r) => (Date.now() - r.lastActivity < IDLE_TIMEOUT_MS ? <span className="font-semibold text-success">Hoạt động</span> : <span className="text-warning-fg">Đã khóa do không thao tác 15 phút (BR-AUTH-03)</span>),
    },
    {
      key: 'act',
      header: <span className="sr-only">Thao tác</span>,
      headerClassName: 'w-1',
      cell: (r) => (
        <div className="flex justify-end">
          <Button size="sm" variant="danger" onClick={() => setTarget(r)} disabled={r.username === actor.username} disabledReason={r.username === actor.username ? 'Đây là phiên của bạn — dùng Đăng xuất' : undefined}>
            Đóng phiên<span className="sr-only"> {r.username}</span>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Phiên làm việc" description="Mỗi tài khoản chỉ 1 phiên hoạt động (BR-AUTH-02). Danh sách tự cập nhật khi có đăng nhập/đóng phiên ở tab khác." />
      <DataTable caption="Phiên làm việc đang mở" columns={columns} rows={rows} rowKey={(r) => r.username} empty={<EmptyState icon={MonitorX} title="Không có phiên nào đang mở" />} />
      <ConfirmDialog
        open={!!target}
        tone="danger"
        title={`Đóng phiên của ${target?.username ?? ''}?`}
        confirmLabel="Đóng phiên"
        onCancel={() => setTarget(null)}
        onConfirm={() => {
          if (!target) return;
          closeDemoSession(target.username, actor.username);
          demoAdmin.logSessionClose(target.username, actor);
          notify.success('Đã đóng phiên', `${target.username} phải đăng nhập lại`);
          setTarget(null);
        }}
      >
        Thiết bị đang dùng tài khoản này bị đăng xuất ngay; dữ liệu chưa lưu trên màn hình đó sẽ mất. Hành động được ghi audit.
      </ConfirmDialog>
    </>
  );
}
