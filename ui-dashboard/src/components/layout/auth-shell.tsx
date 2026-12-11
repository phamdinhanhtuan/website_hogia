/** Nền tối (token hero) với hai khối cong + thẻ trắng ở giữa; dùng cho trang 404. */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative grid min-h-svh place-items-center overflow-hidden bg-hero p-4">
      <div aria-hidden className="absolute -bottom-[45vmax] -left-[20vmax] size-[90vmax] rounded-full border-[14vmax] border-hero-foreground/[0.04]" />
      <div aria-hidden className="absolute -top-[30vmax] -right-[25vmax] size-[60vmax] rounded-full bg-hero-foreground/[0.05]" />
      <div className="relative w-full max-w-[440px] rounded-2xl bg-card p-6 shadow-[var(--shadow-dialog)] sm:p-8">{children}</div>
    </main>
  );
}
