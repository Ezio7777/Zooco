import { cn } from "@/shared/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-ink/8 dark:bg-white/8", className)} />;
}

export function ReminderCardSkeleton() {
  return (
    <div className="rounded-2xl bg-surface dark:bg-surface-dark shadow-soft border border-ink/5 dark:border-white/5 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-4 rounded-full" />
      </div>
      <Skeleton className="h-3 w-40" />
      <Skeleton className="h-3 w-24" />
    </div>
  );
}
