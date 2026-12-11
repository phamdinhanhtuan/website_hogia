"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/layout/logo";

/** Bố cục chia đôi: khối nền tối mang tên hệ thống bên trái (từ màn lg), form bên phải. */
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
    <div className="grid min-h-svh bg-background lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <aside className="hidden flex-col justify-between gap-12 bg-hero p-10 text-hero-foreground lg:flex xl:p-14">
        <Logo inverted />
        <div className="grid gap-3">
          <p className="max-w-lg text-3xl leading-tight font-medium tracking-tight xl:text-4xl">
            Hệ thống quản lý kho nguyên liệu &amp; sản xuất dược phẩm
          </p>
          <p className="text-sm text-hero-foreground/60">Công ty TNHH Công nghệ và Thương mại Hồ Gia</p>
        </div>
      </aside>

      <main className="grid place-items-center p-6 sm:p-10">
        <div className="w-full max-w-sm">
          <Logo className="mb-10 lg:hidden" />
          <h1 className="text-3xl font-medium tracking-[-0.03em]">Đăng nhập hệ thống</h1>

          <form onSubmit={submit} className="mt-8 grid gap-4" noValidate>
            <div className="grid gap-1.5">
              <Label htmlFor="username">Tên đăng nhập</Label>
              <Input id="username" autoComplete="username" autoFocus className="h-11" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Nhập tên đăng nhập" aria-invalid={!!error && !username.trim()} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="password">Mật khẩu</Label>
              <div className="relative">
                <Input id="password" type={show ? "text" : "password"} autoComplete="current-password" className="h-11 pr-11" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Nhập mật khẩu" aria-invalid={!!error && !password.trim()} />
                <button type="button" onClick={() => setShow((s) => !s)} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground hover:text-foreground" aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}>
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>
            {error && <p className="text-sm text-danger-ink" role="alert">{error}</p>}
            <Button type="submit" className="mt-2 h-11 text-sm">Đăng nhập</Button>
          </form>
        </div>
      </main>
    </div>
  );
}
