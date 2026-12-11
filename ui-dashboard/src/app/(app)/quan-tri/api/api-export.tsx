"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Copy, Download, FileSpreadsheet, KeyRound, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageBody, PageHeader, Panel, PanelHead } from "@/components/common/page";
import { Pill } from "@/components/common/status";
import { API_ENDPOINTS, API_KEYS, LOTS, LOT_STATUS, materialName } from "@/lib/mock-data";
import { formatDateTime } from "@/lib/dates";

const REPORTS = [
  { value: "nxt", label: "Nhập – Xuất – Tồn vật lý theo lô" },
  { value: "ton", label: "Tồn kho theo nguyên liệu" },
];

function csvCell(v: string | number) {
  const s = String(v);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Xuất CSV từ dữ liệu mẫu ngay trên trình duyệt (UTF-8 có BOM để Excel đọc đúng tiếng Việt). Không có cột giá trị tiền. */
function downloadCsv(kind: string, from: string, to: string) {
  const header = ["Lô kho", "Nguyên liệu", "Mã lô NCC", "NSX", "HSD", "Số bao", "Nhập (g)", "Xuất (g)", "Tồn (g)", "Trạng thái"];
  const rows = LOTS.map((l) => {
    const nhap = l.bags * l.spec;
    return [l.code, materialName(l.material), l.supplierLot, l.mfg, l.exp, l.bags, nhap, nhap - l.remaining, l.remaining, LOT_STATUS[l.status].label];
  });
  const meta = [`# Báo cáo: ${REPORTS.find((r) => r.value === kind)?.label}`, `# Kỳ: ${from} → ${to}`, "# Đơn vị khối lượng: gram (số nguyên)"];
  const body = [...meta, header.map(csvCell).join(","), ...rows.map((r) => r.map(csvCell).join(","))].join("\r\n");
  const blob = new Blob(["﻿" + body], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `hogia-${kind}-${from}_${to}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function randomKey() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return "hg_ro_" + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function ApiExport() {
  const [keys, setKeys] = useState(API_KEYS);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [keyName, setKeyName] = useState("");
  const [report, setReport] = useState(REPORTS[0].value);
  const [from, setFrom] = useState("2026-12-01");
  const [to, setTo] = useState("2026-12-11");

  const create = () => {
    const k = randomKey();
    setKeys((ks) => [{ name: keyName.trim(), prefix: k.slice(0, 10), createdAt: "2026-12-11", lastUsed: "", scope: "Read-only", active: true }, ...ks]);
    setNewKey(k);
    setKeyName("");
    setCreateOpen(false);
  };

  return (
    <PageBody>
      <PageHeader
        title="Cổng API Read-only & Xuất dữ liệu"
        wbs="1.4"
      />

      <div className="col-span-12 xl:col-span-7">
        <Panel className="h-full">
          <PanelHead title="Endpoint dữ liệu chuẩn" description="Header: X-API-Key · chỉ phương thức GET" />
          <ul className="grid gap-2 px-5 pb-5 sm:px-6">
            {API_ENDPOINTS.map((e) => (
              <li key={e.path} className="flex flex-wrap items-center gap-3 rounded-xl border px-3 py-2.5">
                <Pill tone="success" dot={false} className="font-mono">{e.method}</Pill>
                <code className="font-mono text-sm">{e.path}</code>
                <span className="text-xs text-muted-foreground">{e.desc}</span>
              </li>
            ))}
          </ul>
          <pre className="mx-5 mb-5 overflow-x-auto rounded-xl bg-foreground p-4 font-mono text-xs leading-relaxed text-background sm:mx-6">
{`curl -H "X-API-Key: hg_ro_••••••••" \\
  "https://<may-chu-wms>/api/v1/inventory?material=PARA"

{ "data": [ { "lot": "L2611-PARA-01", "remaining_g": 431000,
              "status": "RELEASED", "exp": "2027-02-14" } ] }`}
          </pre>
        </Panel>
      </div>

      <div className="col-span-12 xl:col-span-5">
        <Panel className="h-full">
          <PanelHead title="Xuất báo cáo" description="Chỉ số lượng & khối lượng vật lý — không có cột giá trị" />
          <div className="grid gap-4 px-5 pb-6 sm:px-6">
            <div className="grid gap-1.5">
              <Label>Loại báo cáo</Label>
              <Select value={report} onValueChange={(v) => setReport(String(v))}>
                <SelectTrigger className="h-10 w-full rounded-lg"><SelectValue>{REPORTS.find((r) => r.value === report)?.label}</SelectValue></SelectTrigger>
                <SelectContent>{REPORTS.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="from">Từ ngày</Label>
                <Input id="from" type="date" className="h-10" value={from} onChange={(e) => setFrom(e.target.value)} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="to">Đến ngày</Label>
                <Input id="to" type="date" className="h-10" value={to} onChange={(e) => setTo(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                className="h-11 rounded-xl"
                disabled={!from || !to || to < from}
                onClick={() => {
                  downloadCsv(report, from, to);
                  toast.success("Đã tạo file CSV");
                }}
              >
                <Download /> CSV
              </Button>
              <Button
                className="h-11 rounded-xl"
                disabled={!from || !to || to < from}
                onClick={() => {
                  downloadCsv(report, from, to);
                  toast.success("Đã tạo file mở được bằng Excel", { description: "Bản thật xuất .xlsx ở backend." });
                }}
              >
                <FileSpreadsheet /> Excel
              </Button>
            </div>
            {to < from && <p className="text-xs text-danger-ink">Ngày kết thúc phải sau ngày bắt đầu.</p>}
          </div>
        </Panel>
      </div>

      <div className="col-span-12">
        <Panel>
          <PanelHead title="API Key" description="Khóa chỉ hiển thị đầy đủ 1 lần lúc tạo; hệ thống lưu bản băm." action={<Button className="rounded-xl" onClick={() => setCreateOpen(true)}><Plus /> Tạo API Key</Button>} />
          <div className="overflow-x-auto px-2 pb-3">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Tên</TableHead>
                  <TableHead>Khóa</TableHead>
                  <TableHead>Phạm vi</TableHead>
                  <TableHead>Tạo ngày</TableHead>
                  <TableHead>Dùng lần cuối</TableHead>
                  <TableHead className="pr-4 text-right">Trạng thái</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {keys.map((k) => (
                  <TableRow key={k.prefix}>
                    <TableCell className="pl-4 font-medium"><span className="flex items-center gap-2"><KeyRound className="size-4 text-muted-foreground" />{k.name}</span></TableCell>
                    <TableCell className="font-mono text-xs">{k.prefix}••••••••</TableCell>
                    <TableCell><Pill tone="info" dot={false}>{k.scope}</Pill></TableCell>
                    <TableCell className="tabular-nums">{k.createdAt.split("-").reverse().join("/")}</TableCell>
                    <TableCell className="tabular-nums">{k.lastUsed ? formatDateTime(k.lastUsed) : "Chưa dùng"}</TableCell>
                    <TableCell className="pr-4 text-right">
                      {k.active ? (
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-lg"
                          onClick={() => {
                            setKeys((ks) => ks.map((x) => (x.prefix === k.prefix ? { ...x, active: false } : x)));
                            toast.success(`Đã thu hồi khóa ${k.name}`);
                          }}
                        >
                          Thu hồi
                        </Button>
                      ) : (
                        <Pill tone="neutral">Đã thu hồi</Pill>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Panel>
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Tạo API Key chỉ đọc</DialogTitle>
            <DialogDescription>Khóa chỉ gọi được 4 endpoint GET ở trên.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-1.5">
            <Label htmlFor="key-name">Tên hệ thống sử dụng*</Label>
            <Input id="key-name" className="h-10" value={keyName} onChange={(e) => setKeyName(e.target.value)} placeholder="vd: Phần mềm kế toán" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Hủy</Button>
            <Button disabled={!keyName.trim()} onClick={create}>Tạo khóa</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!newKey} onOpenChange={(o) => !o && setNewKey(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Sao chép khóa ngay</DialogTitle>
            <DialogDescription>Đây là lần duy nhất khóa đầy đủ được hiển thị (khóa demo, không dùng được).</DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2 rounded-xl bg-muted p-3">
            <code className="flex-1 font-mono text-xs break-all">{newKey}</code>
            <Button
              size="icon"
              variant="outline"
              aria-label="Sao chép"
              onClick={() => {
                if (newKey) void navigator.clipboard?.writeText(newKey);
                toast.success("Đã sao chép");
              }}
            >
              <Copy />
            </Button>
          </div>
          <DialogFooter>
            <Button onClick={() => setNewKey(null)}>Tôi đã lưu khóa</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageBody>
  );
}
