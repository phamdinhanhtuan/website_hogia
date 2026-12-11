"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Lock, LogOut, MonitorSmartphone, ShieldCheck, Timer, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { PageTabsList, PageTabsTrigger } from "@/components/common/page-tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageBody, PageHeader, Panel, PanelHead, StatCard } from "@/components/common/page";
import { Pill } from "@/components/common/status";
import { PERMISSIONS, ROLES, USERS, type RoleKey, type User } from "@/lib/mock-data";
import { formatDateTime } from "@/lib/dates";
import { cn, initials } from "@/lib/utils";

const SESSION: Record<User["session"], { label: string; tone: "success" | "warning" | "neutral" }> = {
  ACTIVE: { label: "Đang hoạt động", tone: "success" },
  LOCKED: { label: "Đã khóa (15 phút)", tone: "warning" },
  OFFLINE: { label: "Ngoại tuyến", tone: "neutral" },
};
const ROLE_KEYS = Object.keys(ROLES) as RoleKey[];

export function UsersAdmin() {
  const [users, setUsers] = useState(USERS);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState<{ name: string; username: string; role: RoleKey }>({ name: "", username: "", role: "THU_KHO_1" });

  const kick = (u: User) => {
    setUsers((us) => us.map((x) => (x.id === u.id ? { ...x, session: "OFFLINE", device: "—" } : x)));
    toast.success(`Đã thu hồi phiên của ${u.name}`);
  };

  const add = () => {
    setUsers((us) => [...us, { id: `u${us.length + 1}`, name: form.name.trim(), username: form.username.trim(), role: form.role, session: "OFFLINE", device: "—", lastActive: "2026-12-11T08:45" }]);
    setAddOpen(false);
    setForm({ name: "", username: "", role: "THU_KHO_1" });
    toast.success("Đã tạo tài khoản", { description: "Mật khẩu tạm gửi riêng cho người dùng, đổi ở lần đăng nhập đầu." });
  };

  return (
    <PageBody>
      <PageHeader
        title="Người dùng, vai trò & phiên làm việc"
        actions={<Button className="rounded-xl" onClick={() => setAddOpen(true)}><UserPlus /> Thêm người dùng</Button>}
      />
      <div className="col-span-12 sm:col-span-4">
        <StatCard title="Phiên đang hoạt động" value={users.filter((u) => u.session === "ACTIVE").length} unit={`/ ${users.length}`} icon={MonitorSmartphone} tone="success" />
      </div>
      <div className="col-span-12 sm:col-span-4">
        <StatCard title="Phiên bị khóa do không thao tác" value={users.filter((u) => u.session === "LOCKED").length} icon={Timer} tone="warning" />
      </div>
      <div className="col-span-12 sm:col-span-4">
        <StatCard title="Vai trò" value={ROLE_KEYS.length} icon={ShieldCheck} hint="Kiểm cảng · TK1 · TK2 · Trưởng kho · QC · Admin" />
      </div>

      <Tabs defaultValue="users" className="col-span-12 gap-4">
        <PageTabsList>
          <PageTabsTrigger value="users">Người dùng</PageTabsTrigger>
          <PageTabsTrigger value="rbac">Ma trận quyền</PageTabsTrigger>
          <PageTabsTrigger value="policy">Chính sách phiên</PageTabsTrigger>
        </PageTabsList>

        <TabsContent value="users">
          <Panel>
            <div className="overflow-x-auto px-2 py-3">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-4">Người dùng</TableHead>
                    <TableHead>Vai trò</TableHead>
                    <TableHead>Phiên</TableHead>
                    <TableHead>Thiết bị</TableHead>
                    <TableHead>Hoạt động cuối</TableHead>
                    <TableHead className="pr-4 text-right">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell className="pl-4">
                        <span className="flex items-center gap-3">
                          <Avatar className="size-8"><AvatarFallback className="text-xs">{initials(u.name)}</AvatarFallback></Avatar>
                          <span>
                            <span className="block font-medium">{u.name}</span>
                            <span className="text-xs text-muted-foreground">@{u.username}</span>
                          </span>
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="block">{ROLES[u.role].label}</span>
                        <span className="text-xs text-muted-foreground">{ROLES[u.role].device}</span>
                      </TableCell>
                      <TableCell><Pill tone={SESSION[u.session].tone}>{SESSION[u.session].label}</Pill></TableCell>
                      <TableCell className="text-muted-foreground">{u.device}</TableCell>
                      <TableCell className="tabular-nums">{formatDateTime(u.lastActive)}</TableCell>
                      <TableCell className="pr-4 text-right">
                        {u.session !== "OFFLINE" ? (
                          <Button variant="outline" size="sm" className="rounded-lg" onClick={() => kick(u)}><LogOut /> Thu hồi phiên</Button>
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
        </TabsContent>

        <TabsContent value="rbac">
          <Panel>
            <PanelHead title="Quyền theo vai trò" description="Mỗi vai trò có quyền Xem, Thao tác hoặc Duyệt, áp dụng cho cả giao diện và API." />
            <div className="overflow-x-auto px-2 pb-3">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-4">Chức năng</TableHead>
                    {ROLE_KEYS.map((r) => <TableHead key={r} className="text-center">{ROLES[r].label}</TableHead>)}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {PERMISSIONS.map((p) => (
                    <TableRow key={p.module}>
                      <TableCell className="pl-4 font-medium">{p.module}</TableCell>
                      {ROLE_KEYS.map((r) => {
                        const a = p.access[r];
                        return (
                          <TableCell key={r} className="text-center">
                            {a ? <Pill dot={false} tone={a === "Duyệt" ? "info" : a === "Thao tác" ? "success" : "neutral"}>{a}</Pill> : <span className="text-muted-foreground">—</span>}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Panel>
        </TabsContent>

        <TabsContent value="policy" className="grid gap-4 md:grid-cols-2">
          {[
            { icon: MonitorSmartphone, title: "1 phiên Active / tài khoản", body: "Đăng nhập trên thiết bị mới sẽ thu hồi phiên cũ ngay lập tức; thiết bị cũ nhận thông báo và về màn đăng nhập." },
            { icon: Lock, title: "Tự khóa sau 15 phút", body: "Không chạm hoặc gõ trong 15 phút thì màn hình tự khóa, dữ liệu đang nhập vẫn được giữ. Mở khóa bằng mật khẩu của chính tài khoản." },
            { icon: ShieldCheck, title: "Ghi nhật ký đăng nhập", body: "Mỗi lần đăng nhập, khóa, mở khóa, thu hồi phiên đều ghi IP, thiết bị, thời điểm vào nhật ký bất biến." },
            { icon: Timer, title: "Thử ngay", body: "Mở menu tài khoản ở góc phải, chọn “Khóa màn hình” để xem màn khóa phiên." },
          ].map((c) => (
            <Panel key={c.title}>
              <div className="flex gap-4 p-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-muted"><c.icon className="size-4" /></span>
                <div>
                  <p className="font-semibold">{c.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{c.body}</p>
                </div>
              </div>
            </Panel>
          ))}
        </TabsContent>
      </Tabs>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Thêm người dùng</DialogTitle>
            <DialogDescription>Tài khoản mới bắt buộc đổi mật khẩu ở lần đăng nhập đầu.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="u-name">Họ tên*</Label>
              <Input id="u-name" className="h-10" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="u-username">Tên đăng nhập*</Label>
              <Input id="u-username" className="h-10" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value.replace(/\s/g, "").toLowerCase() })} />
            </div>
            <div className="grid gap-1.5">
              <Label>Vai trò*</Label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v as RoleKey })}>
                <SelectTrigger className={cn("h-10 w-full rounded-lg")}><SelectValue>{ROLES[form.role].label}</SelectValue></SelectTrigger>
                <SelectContent>
                  {ROLE_KEYS.map((r) => <SelectItem key={r} value={r}>{ROLES[r].label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Hủy</Button>
            <Button disabled={!form.name.trim() || !form.username.trim()} onClick={add}>Tạo tài khoản</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageBody>
  );
}
