import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

/** Thanh tab cấp trang: nút cao cho Tablet; màn hẹp thì cuộn ngang trong khung thay vì làm tràn trang. */
export function PageTabsList({ className, ...props }: React.ComponentProps<typeof TabsList>) {
  return <TabsList className={cn("h-11 max-w-full justify-start overflow-x-auto rounded-xl p-1", className)} {...props} />;
}

export function PageTabsTrigger({ className, ...props }: React.ComponentProps<typeof TabsTrigger>) {
  return <TabsTrigger className={cn("h-9 shrink-0 flex-none rounded-lg px-4", className)} {...props} />;
}
