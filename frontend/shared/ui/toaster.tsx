"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, XCircle, Info } from "lucide-react";
import { useToastStore } from "./toast-store";
import { cn } from "@/shared/lib/utils";

const icons = {
  default: Info,
  success: CheckCircle2,
  error: XCircle,
};

export function Toaster() {
  const { toasts, dismiss } = useToastStore();

  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pointer-events-none sm:items-end sm:right-4 sm:left-auto sm:pb-6">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = icons[t.variant ?? "default"];
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 32 }}
              className={cn(
                "pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl bg-ink dark:bg-surface text-white dark:text-ink px-4 py-3 shadow-soft-lg"
              )}
              role="status"
            >
              <Icon className="h-4 w-4 shrink-0 opacity-80" />
              <p className="flex-1 text-sm">{t.message}</p>
              {t.actionLabel && (
                <button
                  onClick={() => {
                    t.onAction?.();
                    dismiss(t.id);
                  }}
                  className="text-sm font-semibold text-brand-300 hover:text-brand-100"
                >
                  {t.actionLabel}
                </button>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
