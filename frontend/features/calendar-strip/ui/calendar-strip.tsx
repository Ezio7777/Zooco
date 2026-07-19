"use client";

import { useMemo, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { addDays, format, isSameDay, isToday, startOfWeek } from "date-fns";
import { cn } from "@/shared/lib/utils";

interface CalendarStripProps {
  selectedDate: Date;
  onSelect: (date: Date) => void;
  /** Optional: dates (yyyy-MM-dd) that had every reminder completed, used to render the streak chain */
  completedDateKeys?: Set<string>;
}

const DAYS_BEFORE = 60;
const DAYS_AFTER = 60;

export function CalendarStrip({ selectedDate, onSelect, completedDateKeys }: CalendarStripProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const days = useMemo(() => {
    const anchor = startOfWeek(new Date(), { weekStartsOn: 1 });
    return Array.from({ length: DAYS_BEFORE + DAYS_AFTER }, (_, i) => addDays(anchor, i - DAYS_BEFORE));
  }, []);

  useEffect(() => {
    const container = scrollerRef.current;
    const el = container?.querySelector<HTMLButtonElement>('[data-selected="true"]');
    
    if (container && el) {
      // Calculate manual scroll position to center the element 
      // without triggering parent scrolling.
      const containerWidth = container.clientWidth;
      const elLeft = el.offsetLeft;
      const elWidth = el.clientWidth;
      
      const scrollPosition = elLeft - (containerWidth / 2) + (elWidth / 2);
      
      container.scrollTo({
        left: scrollPosition,
        behavior: "smooth"
      });
    }
  }, [selectedDate]);

  return (
    <div className="relative">
      <div
        ref={scrollerRef}
        className="no-scrollbar flex gap-2 overflow-x-auto scroll-smooth px-1 py-1"
        role="listbox"
        aria-label="Select a day"
      >
        {days.map((day) => {
          const selected = isSameDay(day, selectedDate);
          const today = isToday(day);
          const key = format(day, "yyyy-MM-dd");
          const completed = completedDateKeys?.has(key);

          return (
            <button
              key={key}
              data-selected={selected}
              role="option"
              aria-selected={selected}
              aria-label={format(day, "EEEE, MMMM d")}
              onClick={() => onSelect(day)}
              className="relative flex h-[60px] w-11 shrink-0 flex-col items-center justify-center gap-1 rounded-2xl focus-visible:outline-none"
            >
              {selected && (
                <motion.span
                  layoutId="calendar-strip-highlight"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  className="absolute inset-0 rounded-2xl bg-white/20"
                />
              )}
              <span className={cn("relative text-[10px] font-medium uppercase tracking-wide", selected ? "text-white" : "text-white/70")}>
                {format(day, "EEEEE")}
              </span>
              <span
                className={cn(
                  "relative flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold tabular-nums transition-colors",
                  selected
                    ? "bg-white text-brand-600"
                    : today
                    ? "bg-white/25 text-white ring-1 ring-white/60"
                    : completed
                    ? "bg-white/30 text-white"
                    : "text-white/85"
                )}
              >
                {format(day, "d")}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}