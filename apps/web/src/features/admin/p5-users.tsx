'use client';

import { Check, UserPlus } from 'lucide-react';
import { DataTable, type Column } from '@/components/data/data-table';
import { Alert } from '@/components/feedback/alert';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/shared/button';
import { PC_SCREENS, TABLET_SCREENS } from '@/features/navigation/screens';
import { IDLE_TIMEOUT_MS } from '@/lib/config';
import { ROLE_INFO } from '@/lib/roles';
import { DEMO_ACCOUNTS } from '@/mocks/demo-accounts';
import { Role, type SessionUser } from '@/types/auth';
import { useDemoSessions } from './session-list';

const ROLES = Object.values(Role);
const ADD_USER_REASON = 'docs/05 chưa định nghĩa API quản lý người dùng (thêm/sửa/khóa) — chờ BA & Backend';

/** P5 — Người dùng & vai trò (BR-AUTH-01). Danh sách chỉ đọc: docs/05 chưa có API quản lý người dùng. */
export function P5Users() {
  const sessions = useDemoSessions();
  const online = (u: string) => {
    const s = sessions.find((x) => x.username === u);
    return s ? (Date.now() - s.lastActivity < IDLE_TIMEOUT_MS ? 'active' : 'idle') : 'none';
  };

  const columns: Column<SessionUser>[] = [
    { key: 'u', header: 'Tài khoản', cell: (u) => <span className="font-mono">{u.username}</span>, sortValue: (u) => u.username },
    { key: 'n', header: 'Họ tên', cell: (u) => u.fullName, sortValue: (u) => u.fullName },
    { key: 'r', header: 'Vai trò', cell: (u) => u.roles.map((r) => ROLE_INFO[r].label).join(', ') },
    { key: 'd', header: 'Thiết bị', cell: (u) => ROLE_INFO[u.roles[0]].device },
    { key: 'duty', header: 'Nhiệm vụ (DOCX §2)', cell: (u) => <span className="text-caption">{ROLE_INFO[u.roles[0]].duty}</span> },
    {
      key: 's',
      header: 'Phiên',
      cell: (u) => {
        const s = online(u.username);
        return s === 'active' ? <span className="font-semibold text-success">Đang hoạt động</span> : s === 'idle' ? <span className="text-warning-fg">Không thao tác &gt; 15 phút</span> : <span className="text-text-muted">Chưa đăng nhập</span>;
      },
    },
  ];

  const screens = [...TABLET_SCREENS, ...PC_SCREENS];
  return (
    <>
      <PageHeader
        title="Người dùng & vai trò"
        description="6 vai trò theo DOCX §2 / BR-AUTH-01. Dữ liệu demo — chưa phải tài khoản trong database."
        actionsHint={ADD_USER_REASON}
        actions={
          <Button variant="primary" icon={UserPlus} disabled disabledReason={ADD_USER_REASON}>
            Thêm người dùng
          </Button>
        }
      />
      <DataTable caption="Danh sách người dùng" columns={columns} rows={DEMO_ACCOUNTS} rowKey={(u) => u.id} paginate={false} />

      <h2 className="mt-8 mb-2 text-h2">Ma trận phân quyền màn hình</h2>
      <Alert tone="info" title="Ma trận theo DOCX §8 — trạng thái ĐỀ XUẤT, chưa được Bên đặt hàng xác nhận" className="mb-4">
        Backend thật kiểm tra quyền bằng @Roles trên từng endpoint; bảng này chỉ phản ánh màn hình nào hiển thị cho vai trò nào.
      </Alert>
      <div className="overflow-x-auto rounded-lg border border-border bg-surface shadow-card">
        <table className="w-full text-body">
          <caption className="sr-only">Ma trận vai trò × màn hình</caption>
          <thead className="bg-surface-muted">
            <tr className="h-10">
              <th scope="col" className="px-4 text-left font-semibold">Màn hình</th>
              {ROLES.map((r) => (
                <th key={r} scope="col" className="px-3 text-center font-semibold whitespace-nowrap">
                  {ROLE_INFO[r].label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {screens.map((s) => (
              <tr key={s.slug} className="h-10 border-t border-border hover:bg-primary-50">
                <th scope="row" className="px-4 text-left font-normal">
                  <span className="mr-2 font-mono text-caption text-text-muted">{s.code}</span>
                  {s.title}
                </th>
                {ROLES.map((r) => (
                  <td key={r} className="px-3 text-center">
                    {s.roles.includes(r) ? (
                      <>
                        <Check aria-hidden className="mx-auto size-5 text-success" />
                        <span className="sr-only">Có quyền</span>
                      </>
                    ) : (
                      <>
                        <span aria-hidden className="text-text-muted">—</span>
                        <span className="sr-only">Không có quyền</span>
                      </>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
