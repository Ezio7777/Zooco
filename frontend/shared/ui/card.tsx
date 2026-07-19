import { cn } from "@/shared/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-surface dark:bg-surface-dark shadow-soft border border-ink/5 dark:border-white/5",
        className
      )}
      {...props}
    />
  );
}
