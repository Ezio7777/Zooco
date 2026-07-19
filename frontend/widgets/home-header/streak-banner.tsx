"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { format } from "date-fns";
import { Flame } from "lucide-react";
import { CalendarStrip } from "@/features/calendar-strip/ui/calendar-strip";
import { CircularProgress } from "@/shared/ui/circular-progress";
import { ReminderOccurrence } from "@/entities/reminder/model/types";
import { getMotivationalMessage } from "@/shared/lib/motivational-message";
import { celebrateCompletion } from "@/shared/lib/confetti";

interface StreakBannerProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  streak: number;
  completionPct: number;
  reminders: ReminderOccurrence[];
}

export function StreakBanner({ selectedDate, onSelectDate, streak, completionPct, reminders }: StreakBannerProps) {
  const hasCelebrated = useRef(false);
  const message = getMotivationalMessage(completionPct, streak, reminders);

  useEffect(() => {
    if (completionPct === 100 && reminders.length > 0 && !hasCelebrated.current) {
      celebrateCompletion();
      hasCelebrated.current = true;
    }
    if (completionPct < 100) hasCelebrated.current = false;
  }, [completionPct, reminders.length]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-500 to-brand-700 p-5 shadow-soft-lg"
    >
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-16 -left-8 h-44 w-44 rounded-full bg-black/10"
        aria-hidden
      />

      {/* Fixed-height header row: CircularProgress is a constant 72px, and the
          streak number column has a reserved width so 1-vs-2-digit streak
          counts never nudge the ring beside it. */}
      <div className="relative flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-white/90">
            <Flame className="h-4 w-4 shrink-0" />
            <span className="text-xs font-semibold uppercase tracking-wide">
              Your streak
            </span>
          </div>

          <p className="mt-1 font-display text-2xl font-bold text-white tabular-nums">
            {streak} {streak === 1 ? "day" : "days"}
          </p>

          <p className="mt-0.5 text-xs text-white/75">
            {format(selectedDate, "MMMM yyyy")}
          </p>
        </div>

        <div className="shrink-0">
          <CircularProgress value={completionPct} label="today" />
        </div>
      </div>

      <div className="relative mt-4">
        <CalendarStrip selectedDate={selectedDate} onSelect={onSelectDate} />
      </div>

      {/* Fixed-height, absolutely-positioned crossfade: the message region's
          box never resizes regardless of how long the copy is, so switching
          dates can't shift anything below the card (zero CLS contribution). */}
      <div className="relative mt-3 h-5 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={message}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 truncate text-sm font-medium text-white/95"
          >
            {message}
          </motion.p>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
