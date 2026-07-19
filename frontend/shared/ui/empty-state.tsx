"use client";

import { motion } from "framer-motion";
import { PawPrint } from "lucide-react";
import { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
}

export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-ink/12 dark:border-white/12 px-6 py-12 text-center"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 dark:bg-brand-900/30 text-brand-500">
        {icon ?? <PawPrint className="h-6 w-6" />}
      </div>
      <div className="space-y-1">
        <p className="font-display font-semibold text-ink dark:text-ink-dark">{title}</p>
        <p className="text-sm text-ink-muted dark:text-ink-muted-dark max-w-xs">{description}</p>
      </div>
      {action}
    </motion.div>
  );
}
