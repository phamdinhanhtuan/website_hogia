"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, MonitorSmartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/layout/logo";
import { AuthShell } from "@/components/layout/auth-shell";
import { ROLES, USERS, type RoleKey } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

/** Bố cục đăng nhập theo template: thẻ trắng giữa nền tối có mảng cong. */
export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [role, setRole] = useState<RoleKey | null>(null);

  const pick = (r: RoleKey) => {
    const u = USERS.find((x) => x.role === r);
    if (!u) return;
    setRole(r);
    setUsername(u.username);
    setPassword("");
    setError("");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Nhập tên đăng nhập và mật khẩu.");
      return;
    }
    router.push("/");
  };

  return (
    <AuthShell>
        <div className="flex flex-col items-center gap-3 text-center">
          <Logo className="justify-center" />
          <div>
            <h1 className="text-xl font-semibold">Đăng nhập hệ thống</h1>
            <p className="text-sm text-muted-foreground">Mỗi tài khoản chỉ giữ 1 phiên hoạt động</p>
          </div>
        </div>

        <form onSubmit={submit} className="mt-6 grid gap-4" noValidate>
          <div className="grid gap-1.5">
            <Label htmlFor="username">Tên đăng nhập*</Label>
            <Input id="username" autoComplete="username" className="h-10" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="vd: mai.tk1" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="password">Mật khẩu*</Label>
            <div className="relative">
              <Input id="password" type={show ? "text" : "password"} autoComplete="current-password" className="h-10 pr-10" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Nhập mật khẩu" />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute inset-y-0 right-0 grid w-10 place-items-center text-muted-foreground hover:text-foreground" aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}>
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Phiên tự khóa sau 15 phút không thao tác.</p>
          {error && <p className="text-sm text-danger-ink" role="alert">{error}</p>}
          <Button type="submit" className="h-10 text-sm">Đăng nhập</Button>
        </form>

        <div className="mt-6 rounded-xl border bg-muted/50 p-3">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <MonitorSmartphone className="size-3.5" /> Chọn vai trò demo (điền sẵn tên đăng nhập, mật khẩu nhập bất kỳ)
          </p>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {(Object.keys(ROLES) as RoleKey[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => pick(r)}
                className={cn(
                  "rounded-lg border bg-background px-2 py-1.5 text-left text-xs transition-colors hover:border-foreground/30",
                  role === r && "border-foreground ring-1 ring-foreground",
                )}
              >
                <span className="block font-medium">{ROLES[r].label}</span>
                <span className="text-[11px] text-muted-foreground">{ROLES[r].device}</span>
              </button>
            ))}
          </div>
        </div>
    </AuthShell>
  );
}
