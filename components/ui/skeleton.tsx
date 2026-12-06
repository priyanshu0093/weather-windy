import { cn } from "@/lib/utils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-2xl bg-foreground/5 dark:bg-white/5 backdrop-blur-sm",
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
