"use client";

import { useMemo, useState } from "react";
import { FileClock, SearchIcon, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageBody, PageHeader, Panel, Field } from "@/components/common/page";
import { Pill, type Tone } from "@/components/common/status";
import { AUDIT_ACTION, AUDIT_FIELD, AUDIT_LOG, ROLES, auditValue, type AuditEntry } from "@/lib/mock-data";
import { formatDateTime } from "@/lib/dates";
import { EmptyRow } from "@/components/common/empty-row";

const ACTION_TONE: Record<AuditEntry["action"], Tone> = { THEM: "success", SUA: "info", DOI_TRANG_THAI: "warning", OVERRIDE: "danger", DANG_NHAP: "neutral" };
const ACTIONS = Object.keys(AUDIT_ACTION) as AuditEntry["action"][];

export function AuditLog() {
  const [q, setQ] = useState("");
  const [action, setAction] = useState<AuditEntry["action"] | "ALL">("ALL");
  const [open, setOpen] = useState<AuditEntry | null>(null);

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return AUDIT_LOG.filter((a) => (action === "ALL" || a.action === action) && (!t || `${a.user} ${a.entity} ${a.ip} ${a.device}`.toLowerCase().includes(t)));
  }, [q, action]);

  return (
    <PageBody>
      <PageHeader
        title="Nhật ký hệ thống (Audit Trail)"
      />
      <div className="col-span-12 flex items-start gap-3 rounded-2xl border border-info/30 bg-info/6 p-4 text-sm">
        <ShieldAlert className="mt-0.5 size-4 shrink-0 text-info-ink" />
        <p><span className="font-medium">Bất biến:</span> nhật ký chỉ được ghi thêm, không thể sửa hay xóa. Dữ liệu nghiệp vụ khi xóa chỉ được đánh dấu, không mất hẳn.</p>
      </div>
      <div className="col-span-12">
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
            <div className="flex flex-wrap gap-1.5">
              <Button size="sm" variant={action === "ALL" ? "secondary" : "ghost"} className="h-8 rounded-full px-3" onClick={() => setAction("ALL")}>Tất cả</Button>
              {ACTIONS.map((a) => (
                <Button key={a} size="sm" variant={action === a ? "secondary" : "ghost"} className="h-8 rounded-full px-3" onClick={() => setAction(a)}>{AUDIT_ACTION[a]}</Button>
              ))}
            </div>
            <InputGroup className="w-full rounded-xl sm:w-72">
              <InputGroupInput placeholder="Tìm người dùng, đối tượng, IP…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Tìm nhật ký" />
              <InputGroupAddon><SearchIcon /></InputGroupAddon>
            </InputGroup>
          </div>
          <div className="overflow-x-auto border-t px-2 pb-3">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">#</TableHead>
                  <TableHead>Thời điểm</TableHead>
                  <TableHead>Người dùng</TableHead>
                  <TableHead>Hành vi</TableHead>
                  <TableHead>Đối tượng</TableHead>
                  <TableHead>IP · Thiết bị</TableHead>
                  <TableHead className="pr-4 text-right">Thay đổi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 && <EmptyRow colSpan={7} title="Không có bản ghi phù hợp" hint="Thử chọn khoảng thời gian khác hoặc bỏ bớt bộ lọc." />}
                {rows.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="pl-4 text-muted-foreground tabular-nums">{a.id}</TableCell>
                    <TableCell className="tabular-nums">{formatDateTime(a.at)}</TableCell>
                    <TableCell>
                      <span className="block font-medium">{a.user}</span>
                      <span className="text-xs text-muted-foreground">{ROLES[a.role].label}</span>
                    </TableCell>
                    <TableCell><Pill tone={ACTION_TONE[a.action]}>{AUDIT_ACTION[a.action]}</Pill></TableCell>
                    <TableCell className="max-w-64 truncate">{a.entity}</TableCell>
                    <TableCell>
                      <span className="block font-mono text-xs">{a.ip}</span>
                      <span className="text-xs text-muted-foreground">{a.device}</span>
                    </TableCell>
                    <TableCell className="pr-4 text-right">
                      {a.diff.length ? (
                        <Button variant="secondary" size="sm" onClick={() => setOpen(a)}><FileClock /> Xem thay đổi</Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Panel>
      </div>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Bản ghi #{open?.id} · {open && AUDIT_ACTION[open.action]}</DialogTitle>
            <DialogDescription>{open?.entity}</DialogDescription>
          </DialogHeader>
          {open && (
            <>
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-muted/60 p-3 sm:grid-cols-4">
                <Field label="Người dùng">{open.user}</Field>
                <Field label="Thời điểm">{formatDateTime(open.at)}</Field>
                <Field label="IP">{open.ip}</Field>
                <Field label="Thiết bị">{open.device}</Field>
              </div>
              <div className="overflow-hidden rounded-xl border text-xs">
                <div className="grid grid-cols-[1fr_1.4fr_1.4fr] border-b bg-muted/60 px-3 py-2 font-sans font-medium">
                  <span>Trường</span><span>Giá trị cũ</span><span>Giá trị mới</span>
                </div>
                {open.diff.map((d) => (
                  <div key={d.field} className="grid grid-cols-[1fr_1.4fr_1.4fr] gap-2 border-b px-3 py-2 last:border-0">
                    <span>{AUDIT_FIELD[d.field] ?? d.field}</span>
                    <span className="break-all rounded bg-danger/10 px-1.5 py-0.5 text-danger-ink line-through">{auditValue(d.before)}</span>
                    <span className="break-all rounded bg-success/12 px-1.5 py-0.5 text-success-ink">{auditValue(d.after)}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </PageBody>
  );
}
