"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CURRENT_USER, ROLES } from "@/lib/mock-data";
import { initials } from "@/lib/utils";

/** WBS 1.2: tự động khóa phiên khi không tương tác sau 15 phút. */
const IDLE_LIMIT_MS = 15 * 60 * 1000;

const LockContext = createContext<{ lock: () => void }>({ lock: () => {} });
export const useLock = () => useContext(LockContext);

export function LockProvider({ children }: { children: React.ReactNode }) {
  const [locked, setLocked] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router = useRouter();

  const lock = useCallback(() => setLocked(true), []);

  useEffect(() => {
    if (locked) return;
    const reset = () => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setLocked(true), IDLE_LIMIT_MS);
    };
    const events = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    reset();
    return () => {
      events.forEach((e) => window.removeEventListener(e, reset));
      if (timer.current) clearTimeout(timer.current);
    };
  }, [locked]);

  const unlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim().length < 4) {
      setError("Nhập mật khẩu để mở khóa (bản demo: tối thiểu 4 ký tự bất kỳ).");
      return;
    }
    setPassword("");
    setError("");
    setLocked(false);
  };

  return (
    <LockContext.Provider value={{ lock }}>
      {children}
      {locked && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-foreground/90 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="lock-title">
          <form onSubmit={unlock} className="w-full max-w-sm rounded-2xl bg-background p-6 shadow-xl">
            <div className="flex flex-col items-center gap-3 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-muted">
                <Lock className="size-5" />
              </span>
              <h2 id="lock-title" className="text-lg font-semibold">Phiên đã khóa</h2>
              <p className="text-sm text-muted-foreground">
                Tự khóa sau 15 phút không thao tác. Dữ liệu đang nhập được giữ nguyên.
              </p>
              <div className="flex items-center gap-3 rounded-xl border px-3 py-2">
                <Avatar className="size-8">
                  <AvatarFallback>{initials(CURRENT_USER.name)}</AvatarFallback>
                </Avatar>
                <div className="text-left text-sm">
                  <p className="font-medium">{CURRENT_USER.name}</p>
                  <p className="text-xs text-muted-foreground">{ROLES[CURRENT_USER.role].label}</p>
                </div>
              </div>
            </div>
            <div className="mt-5 grid gap-2">
              <Label htmlFor="unlock-pw">Mật khẩu</Label>
              <Input id="unlock-pw" type="password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!error} />
              {error && <p className="text-xs text-danger-ink">{error}</p>}
            </div>
            <div className="mt-5 grid gap-2">
              <Button type="submit" size="lg" className="h-10">Mở khóa</Button>
              <Button type="button" variant="ghost" onClick={() => router.push("/dang-nhap")}>
                Đăng xuất
              </Button>
            </div>
          </form>
        </div>
      )}
    </LockContext.Provider>
  );
}
