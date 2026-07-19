"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeftRight, Cloud, Moon, Sun, Sunrise } from "lucide-react";
import { ReminderCard } from "@/entities/reminder/ui/reminder-card";
import { ReminderCardSkeleton } from "@/shared/ui/skeleton";
import { EmptyState } from "@/shared/ui/empty-state";
import { toast } from "@/shared/ui/toast-store";
import { useToggleReminderCompletion } from "@/features/reminder-complete/model/use-toggle-completion";
import { useUIStore } from "@/shared/hooks/use-ui-store";
import {
  ReminderOccurrence,
  TIME_OF_DAY_ORDER,
  TIME_OF_DAY_LABEL,
  getTimeOfDay,
  TimeOfDay,
} from "@/entities/reminder/model/types";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

const timeOfDayIcon: Record<TimeOfDay, React.ElementType> = {
  morning: Sunrise,
  afternoon: Sun,
  evening: Cloud,
  night: Moon,
};

interface RemindersListProps {
  reminders: ReminderOccurrence[];
  isLoading: boolean;
  dateKey: string;
  onCreateFirst: () => void;
}

export function RemindersList({ reminders, isLoading, dateKey, onCreateFirst }: RemindersListProps) {
  const [grouped, setGrouped] = useState(true);
  const toggleCompletion = useToggleReminderCompletion();
  const openEditForm = useUIStore((s) => s.openEditForm);

  const pending = useMemo(() => reminders.filter((r) => !r.completedAt), [reminders]);
  const completed = useMemo(() => reminders.filter((r) => r.completedAt), [reminders]);

  const byTimeOfDay = useMemo(() => {
    const map = new Map<TimeOfDay, ReminderOccurrence[]>();
    for (const tod of TIME_OF_DAY_ORDER) map.set(tod, []);
    for (const r of pending) {
      map.get(getTimeOfDay(r.reminderTime))!.push(r);
    }
    return map;
  }, [pending]);

  function handleToggle(reminder: ReminderOccurrence) {
    const nextCompleted = !reminder.completedAt;
    toggleCompletion.mutate(
      { id: reminder.id, date: dateKey, completed: nextCompleted },
      {
        onSuccess: () => {
          if (nextCompleted) {
            toast.undo(`"${reminder.title}" marked done`, () => {
              toggleCompletion.mutate({ id: reminder.id, date: dateKey, completed: false });
            });
          }
        },
        onError: () => toast.error("Couldn't update — check your connection"),
      }
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => (
          <ReminderCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (reminders.length === 0) {
    return (
      <EmptyState
        title="Nothing scheduled"
        description="This day is wide open. Add a reminder to start caring for your pet's routine."
        action={
          <Button size="sm" onClick={onCreateFirst}>
            Add a reminder
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-semibold text-ink-muted dark:text-ink-muted-dark">
          {pending.length} pending &middot; {completed.length} done
        </h2>
        <button
          onClick={() => setGrouped((g) => !g)}
          className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-ink-muted hover:bg-ink/6 dark:hover:bg-white/8 focus-visible:outline-none"
          aria-label="Toggle grouping by time of day"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          {grouped ? "Grouped" : "Flat list"}
        </button>
      </div>

      {grouped ? (
        <div className="space-y-6">
          {TIME_OF_DAY_ORDER.map((tod) => {
            const items = byTimeOfDay.get(tod) ?? [];
            if (items.length === 0) return null;
            const Icon = timeOfDayIcon[tod];
            return (
              <section key={tod} aria-label={TIME_OF_DAY_LABEL[tod]}>
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-muted dark:text-ink-muted-dark">
                  <Icon className="h-3.5 w-3.5" />
                  {TIME_OF_DAY_LABEL[tod]}
                </div>
                <div className="space-y-2.5">
                  <AnimatePresence initial={false}>
                    {items.map((reminder) => (
                      <ReminderCard
                        key={reminder.id}
                        reminder={reminder}
                        onToggle={() => handleToggle(reminder)}
                        onEdit={() => openEditForm(reminder.id)}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2.5">
          <AnimatePresence initial={false}>
            {pending.map((reminder) => (
              <ReminderCard
                key={reminder.id}
                reminder={reminder}
                onToggle={() => handleToggle(reminder)}
                onEdit={() => openEditForm(reminder.id)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {completed.length > 0 && (
        <section>
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted dark:text-ink-muted-dark">
            Completed goals
          </div>
          <div className="space-y-2.5">
            <AnimatePresence initial={false}>
              {completed.map((reminder) => (
                <ReminderCard
                  key={reminder.id}
                  reminder={reminder}
                  onToggle={() => handleToggle(reminder)}
                  onEdit={() => openEditForm(reminder.id)}
                />
              ))}
            </AnimatePresence>
          </div>
        </section>
      )}
    </div>
  );
}
