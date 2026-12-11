import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { AuthShell } from "@/components/layout/auth-shell";
import { LinkButton } from "@/components/common/link-button";

export const metadata = { title: "Không tìm thấy" };

export default function NotFound() {
  return (
    <AuthShell>
      <div className="flex flex-col items-center gap-3 text-center">
        <Logo className="justify-center" />
        <p className="mt-4 text-5xl font-semibold tabular-nums">404</p>
        <div>
          <h1 className="text-xl font-semibold">Không tìm thấy màn hình</h1>
          <p className="text-sm text-muted-foreground">Đường dẫn không tồn tại hoặc đã thay đổi.</p>
        </div>
        <LinkButton href="/" className="mt-3 h-10 rounded-xl px-5"><ArrowLeft /> Về Dashboard</LinkButton>
      </div>
    </AuthShell>
  );
}
