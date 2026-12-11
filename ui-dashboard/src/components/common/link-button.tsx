import Link from "next/link";
import { Button } from "@/components/ui/button";

type ButtonProps = React.ComponentProps<typeof Button>;

/** Nút điều hướng: Button của Base UI render thành <a> cần `nativeButton={false}` để giữ đúng ngữ nghĩa. */
export function LinkButton({ href, ...props }: Omit<ButtonProps, "render" | "nativeButton"> & { href: string }) {
  return <Button nativeButton={false} render={<Link href={href} />} {...props} />;
}
