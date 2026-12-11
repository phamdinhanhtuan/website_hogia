/** Nền tối với hai khối cong + thẻ trắng ở giữa — bố cục màn đăng nhập của template shadcnspace. */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative grid min-h-svh place-items-center overflow-hidden bg-foreground p-4 dark:bg-background">
      <div aria-hidden className="absolute -bottom-[45vmax] -left-[20vmax] size-[90vmax] rounded-full border-[14vmax] border-background/[0.04]" />
      <div aria-hidden className="absolute -top-[30vmax] -right-[25vmax] size-[60vmax] rounded-full bg-background/[0.05]" />
      <div className="relative w-full max-w-[440px] rounded-2xl bg-background p-6 shadow-2xl sm:p-8">{children}</div>
    </div>
  );
}
