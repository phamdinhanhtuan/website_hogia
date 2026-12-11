"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/layout/logo";
import { AuthShell } from "@/components/layout/auth-shell";

/** Bố cục đăng nhập theo template: thẻ trắng giữa nền tối có mảng cong. */
export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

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
        <h1 className="text-xl font-semibold">Đăng nhập hệ thống</h1>
      </div>

      <form onSubmit={submit} className="mt-6 grid gap-4" noValidate>
        <div className="grid gap-1.5">
          <Label htmlFor="username">Tên đăng nhập</Label>
          <Input id="username" autoComplete="username" autoFocus className="h-10" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Nhập tên đăng nhập" />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="password">Mật khẩu</Label>
          <div className="relative">
            <Input id="password" type={show ? "text" : "password"} autoComplete="current-password" className="h-10 pr-10" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Nhập mật khẩu" />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute inset-y-0 right-0 grid w-10 place-items-center text-muted-foreground hover:text-foreground" aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}>
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>
        {error && <p className="text-sm text-danger-ink" role="alert">{error}</p>}
        <Button type="submit" className="mt-2 h-10 text-sm">Đăng nhập</Button>
      </form>
    </AuthShell>
  );
}
