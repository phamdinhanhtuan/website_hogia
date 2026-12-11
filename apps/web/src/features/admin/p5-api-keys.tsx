'use client';

import { useState } from 'react';
import { Copy, KeyRound, Plus } from 'lucide-react';
import { DataTable, type Column } from '@/components/data/data-table';
import { Alert } from '@/components/feedback/alert';
import { ConfirmDialog } from '@/components/feedback/dialog';
import { EmptyState } from '@/components/feedback/state-panels';
import { TextField } from '@/components/forms/text-field';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/shared/button';
import { useActor } from '@/features/demo/use-actor';
import { errorMessage } from '@/lib/errors';
import { formatDateTime } from '@/lib/format';
import { notify } from '@/lib/toast';
import { demoAdmin, useDemoDb } from '@/mocks/demo-db';
import type { ApiKeyRecord } from '@/types/wms';

/** P5 — API Key cho Public API chỉ đọc (BR-API-01). Key đầy đủ chỉ hiện 1 lần; hệ thống chỉ lưu tiền tố. */
export function P5ApiKeys() {
  const db = useDemoDb();
  const actor = useActor();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  /** Lỗi hiện trong dialog đang mở (toast bị lớp phủ modal che). */
  const [error, setError] = useState<string>();
  const [created, setCreated] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<'copied' | 'failed' | null>(null);
  const [revoke, setRevoke] = useState<ApiKeyRecord | null>(null);

  async function create() {
    setBusy(true);
    setError(undefined);
    try {
      setCreated(await demoAdmin.createApiKey(name, actor));
      setCopyStatus(null);
      setCreating(false);
      setName('');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function doRevoke() {
    if (!revoke) return;
    setBusy(true);
    setError(undefined);
    try {
      await demoAdmin.revokeApiKey(revoke.id, actor);
      notify.success('Đã thu hồi key', revoke.name);
      setRevoke(null);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    if (!created) return;
    try {
      await navigator.clipboard.writeText(created);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
  }

  const columns: Column<ApiKeyRecord>[] = [
    { key: 'n', header: 'Tên', cell: (k) => k.name, sortValue: (k) => k.name },
    { key: 'p', header: 'Tiền tố', cell: (k) => <span className="font-mono">{k.prefix}…</span> },
    { key: 'sc', header: 'Phạm vi', cell: () => 'Chỉ đọc · 4 endpoint GET' },
    { key: 'c', header: 'Tạo bởi', cell: (k) => <span className="whitespace-nowrap">{k.createdBy} · {formatDateTime(k.createdAt)}</span>, sortValue: (k) => Date.parse(k.createdAt) },
    { key: 's', header: 'Trạng thái', cell: (k) => (k.revokedAt ? <span className="text-danger">Đã thu hồi {formatDateTime(k.revokedAt)}</span> : <span className="font-semibold text-success">Đang hiệu lực</span>) },
    {
      key: 'act',
      header: <span className="sr-only">Thao tác</span>,
      headerClassName: 'w-1',
      cell: (k) => (
        <div className="flex justify-end">
          <Button
            size="sm"
            variant="danger"
            onClick={() => {
              setError(undefined);
              setRevoke(k);
            }}
            disabled={!!k.revokedAt}
            disabledReason={k.revokedAt ? 'Key đã thu hồi' : undefined}
          >
            Thu hồi<span className="sr-only"> key {k.name}</span>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="API Key"
        description="Cho hệ thống ngoài đọc tồn kho qua Public API (GET /public/v1/…). Không có quyền ghi (BR-API-01)."
        actions={
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => {
              setError(undefined);
              setCreating(true);
            }}
          >
            Tạo API Key
          </Button>
        }
      />
      <DataTable caption="Danh sách API Key" columns={columns} rows={db.apiKeys} rowKey={(k) => k.id} empty={<EmptyState icon={KeyRound} title="Chưa có API Key" description="Tạo key để hệ thống ngoài đọc dữ liệu tồn kho." />} />

      <ConfirmDialog
        open={creating}
        tone="info"
        title="Tạo API Key chỉ đọc"
        confirmLabel="Tạo key"
        confirmVariant="primary"
        loading={busy}
        error={creating ? error : undefined}
        confirmDisabledReason={name.trim().length === 0 ? 'Nhập tên gợi nhớ' : undefined}
        onCancel={() => {
          setCreating(false);
          setName('');
        }}
        onConfirm={create}
      >
        <TextField label="Tên gợi nhớ" required value={name} onChange={(e) => setName(e.target.value)} placeholder="VD Hệ thống ERP – đọc tồn" maxLength={80} />
      </ConfirmDialog>

      <ConfirmDialog open={!!created} tone="confirm" title="API Key đã tạo — sao chép ngay" confirmLabel="Tôi đã lưu key" confirmVariant="primary" cancelLabel="Đóng" onCancel={() => setCreated(null)} onConfirm={() => setCreated(null)}>
        <div className="flex flex-col gap-3">
          <Alert tone="warning" title="Key chỉ hiển thị 1 lần">Đóng hộp thoại này sẽ không xem lại được. Hệ thống chỉ lưu tiền tố để nhận diện.</Alert>
          <div className="flex items-center gap-2">
            <code className="min-w-0 flex-1 rounded-sm border border-border bg-surface-muted px-3 py-2 font-mono text-body break-all">{created}</code>
            <Button variant="secondary" size="sm" icon={Copy} onClick={copy}>
              Sao chép
            </Button>
          </div>
          {/* Kết quả sao chép hiện ngay trong dialog (role=status đọc cho trình đọc màn hình) */}
          <p role="status" className={copyStatus === 'failed' ? 'text-label text-danger' : 'text-label text-success'}>
            {copyStatus === 'copied' ? 'Đã sao chép key vào bộ nhớ tạm.' : copyStatus === 'failed' ? 'Không sao chép được — hãy bôi đen và sao chép thủ công.' : ''}
          </p>
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        open={!!revoke}
        tone="danger"
        title={`Thu hồi key “${revoke?.name ?? ''}”?`}
        confirmLabel="Thu hồi"
        loading={busy}
        error={revoke ? error : undefined}
        onCancel={() => setRevoke(null)}
        onConfirm={doRevoke}
      >
        Hệ thống ngoài dùng key này sẽ nhận lỗi 401 ngay. Không khôi phục được — cần tạo key mới.
      </ConfirmDialog>
    </>
  );
}
