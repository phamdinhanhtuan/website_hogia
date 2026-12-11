"use client";

// Nguồn: next-shadcn-admin-dashboard (MIT) — src/app/(main)/auth/v1/login/page.tsx, auth/_components/login-form.tsx
// Giữ: bố cục chia màn (khối màu 1/3 bên trái từ màn lg, form 2/3 bên phải), lỗi hiện ngay dưới từng ô.
// Bỏ: đăng nhập Google, đăng ký, "ghi nhớ 30 ngày" (BR-AUTH-02: tài khoản do Admin cấp, 1 phiên Active).
// Màn T0 (05-screens-tablet): nút Đăng nhập Primary cỡ lớn dưới form; phiên cũ đang mở thì hỏi trước khi đóng.

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LogIn, MonitorSmartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Logo } from "@/components/layout/logo";
import { USERS, type User } from "@/lib/mock-data";

type Errors = { username?: string; password?: string };

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [conflict, setConflict] = useState<User | null>(null);

  const enter = () => {
    setBusy(true);
    router.push("/");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!username.trim()) next.username = "Nhập tên đăng nhập.";
    if (!password) next.password = "Nhập mật khẩu.";
    setErrors(next);
    if (next.username || next.password) return;

    // BR-AUTH-02: mỗi tài khoản 1 phiên Active. Đang có phiên ở thiết bị khác thì hỏi trước khi đóng phiên cũ.
    const user = USERS.find((u) => u.username === username.trim().toLowerCase());
    if (user && user.session === "ACTIVE") {
      setConflict(user);
      return;
    }
    enter();
  };

  return (
    <div className="flex min-h-svh">
      <aside className="hidden flex-col justify-between bg-hero p-10 text-hero-foreground lg:flex lg:w-1/3 xl:p-12">
        <Logo inverted />
        <p className="text-sm opacity-70">Công ty TNHH Công nghệ và Thương mại Hồ Gia</p>
      </aside>

      <main className="flex w-full items-center justify-center bg-background p-6 sm:p-10 lg:w-2/3">
        <div className="w-full max-w-md">
          <Logo className="mb-10 lg:hidden" />
          <h1 className="text-3xl font-medium tracking-[-0.03em]">Đăng nhập</h1>
          <p className="mt-2 text-sm text-muted-foreground">Dùng tài khoản do Quản trị viên cấp.</p>

          <form onSubmit={submit} className="mt-8 grid gap-5" noValidate>
            <div className="grid gap-1.5">
              <Label htmlFor="username">Tên đăng nhập</Label>
              <Input
                id="username"
                autoComplete="username"
                autoCapitalize="none"
                autoFocus
                className="h-11"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setErrors((er) => ({ ...er, username: undefined }));
                }}
                aria-invalid={!!errors.username}
                aria-describedby={errors.username ? "username-error" : undefined}
              />
              {errors.username && <p id="username-error" className="text-sm text-danger-ink">{errors.username}</p>}
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="password">Mật khẩu</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  className="h-11 pr-14"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors((er) => ({ ...er, password: undefined }));
                  }}
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? "password-error" : undefined}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute top-1/2 right-1 -translate-y-1/2 bg-transparent"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                >
                  {show ? <EyeOff /> : <Eye />}
                </Button>
              </div>
              {errors.password && <p id="password-error" className="text-sm text-danger-ink">{errors.password}</p>}
            </div>

            <Button type="submit" size="lg" className="mt-2 w-full" disabled={busy}>
              {busy ? <Spinner /> : <LogIn />} Đăng nhập
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">Quên mật khẩu hoặc bị khóa tài khoản, liên hệ Quản trị viên.</p>
        </div>
      </main>

      {/* T0: phiên cũ sẽ bị đóng. Hủy trái, Tiếp tục phải; bấm ra ngoài không đóng hộp. */}
      <Dialog open={!!conflict} onOpenChange={(o) => !o && setConflict(null)} disablePointerDismissal>
        <DialogContent className="sm:max-w-md" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MonitorSmartphone className="size-5 text-warning-ink" /> Tài khoản đang mở ở thiết bị khác
            </DialogTitle>
            <DialogDescription>
              Tài khoản này đang dùng trên {conflict?.device}. Tiếp tục thì phiên cũ sẽ bị đóng, phần chưa lưu ở thiết bị đó sẽ mất.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-between">
            <Button variant="ghost" onClick={() => setConflict(null)}>Hủy</Button>
            <Button onClick={enter} disabled={busy}>
              {busy && <Spinner />} Tiếp tục
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
