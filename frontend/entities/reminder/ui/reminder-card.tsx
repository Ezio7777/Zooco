"use client";

import { motion } from "framer-motion";
import { Check, Clock, PawPrint, Repeat, SquarePen } from "lucide-react";
import { ReminderOccurrence } from "@/entities/reminder/model/types";
import { formatTime12h, FREQUENCY_LABEL } from "@/shared/lib/date/format";
import { getCategoryStyle } from "@/shared/lib/category-style";
import { cn } from "@/shared/lib/utils";

interface ReminderCardProps {
  reminder: ReminderOccurrence;
  onToggle: () => void;
  onEdit: () => void;
}

export function ReminderCard({ reminder, onToggle, onEdit }: ReminderCardProps) {
  const isCompleted = Boolean(reminder.completedAt);
  const categoryStyle = getCategoryStyle(reminder.category.colorToken);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 40, transition: { duration: 0.2 } }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
      className={cn(
        "group relative flex items-start gap-3 rounded-2xl border p-4 shadow-soft transition-colors",
        isCompleted
          ? "border-transparent bg-surface-muted dark:bg-surface-muted-dark"
          : "border-ink/5 dark:border-white/5 bg-surface dark:bg-surface-dark"
      )}
    >
      <motion.button
        onClick={onToggle}
        whileTap={{ scale: 0.85 }}
        aria-pressed={isCompleted}
        aria-label={isCompleted ? `Mark ${reminder.title} as not done` : `Mark ${reminder.title} as done`}
        className={cn(
          "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors focus-visible:outline-none",
          isCompleted ? "border-brand-500 bg-brand-500" : "border-ink/20 dark:border-white/25 hover:border-brand-500"
        )}
      >
        {isCompleted && (
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 20 }}>
            <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
          </motion.span>
        )}
      </motion.button>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", categoryStyle.dot)} />
          <h3
            className={cn(
              "truncate font-display text-[15px] font-semibold text-ink dark:text-ink-dark",
              isCompleted && "text-ink-muted dark:text-ink-muted-dark line-through decoration-2"
            )}
          >
            {reminder.title}
          </h3>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted dark:text-ink-muted-dark">
          <span className="flex items-center gap-1">
            <PawPrint className="h-3.5 w-3.5" /> For {reminder.pet.name}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> At {formatTime12h(reminder.reminderTime)}
          </span>
          <span className="flex items-center gap-1">
            <Repeat className="h-3.5 w-3.5" /> {FREQUENCY_LABEL[reminder.frequency]}
          </span>
        </div>
      </div>

      <button
        onClick={onEdit}
        aria-label={`Edit ${reminder.title}`}
        className="shrink-0 rounded-full p-1.5 text-ink-muted opacity-0 transition-opacity hover:bg-ink/8 dark:hover:bg-white/10 focus-visible:opacity-100 focus-visible:outline-none group-hover:opacity-100"
      >
        <SquarePen className="h-4 w-4" />
      </button>
    </motion.div>
  );
}
