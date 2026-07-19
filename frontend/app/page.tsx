"use client";

import { useMemo } from "react";
import { format } from "date-fns";
import { AppHeader } from "@/widgets/home-header/app-header";
import { StreakBanner } from "@/widgets/home-header/streak-banner";
import { RemindersList } from "@/widgets/reminders-list/reminders-list";
import { ReminderFormDialog } from "@/widgets/reminder-form-dialog/reminder-form-dialog";
import { FilterBar } from "@/features/reminder-filters/ui/filter-bar";
import { FAB } from "@/shared/ui/fab";
import { useCalendarStore } from "@/features/calendar-strip/model/calendar-store";
import { useFilterStore } from "@/features/reminder-filters/model/filter-store";
import { useReminders } from "@/entities/reminder/api/use-reminders";
import { useStreak } from "@/entities/reminder/api/use-streak";
import { useUIStore } from "@/shared/hooks/use-ui-store";

export default function HomePage() {
  const selectedDate = useCalendarStore((s) => s.selectedDate);
  const setSelectedDate = useCalendarStore((s) => s.setSelectedDate);

  const petId = useFilterStore((s) => s.petId);
  const categoryId = useFilterStore((s) => s.categoryId);
  const status = useFilterStore((s) => s.status);
  const q = useFilterStore((s) => s.q);

  const openCreateForm = useUIStore((s) => s.openCreateForm);

  // Both are derived values that must stay referentially stable across
  // renders that don't actually change them — otherwise a new `filters`
  // object every render would cascade into needless re-renders downstream,
  // even though React Query itself hashes queryKeys by value rather than
  // reference. `selectedDate` only changes via setSelectedDate (calendar
  // click), never via `new Date()` inside a render or inside the key itself.
  const dateKey = useMemo(() => format(selectedDate, "yyyy-MM-dd"), [selectedDate]);
  const filters = useMemo(() => ({ petId, categoryId, status, q }), [petId, categoryId, status, q]);

  const { data: reminders = [], isLoading } = useReminders(dateKey, filters);
  const { data: streak } = useStreak(dateKey);

  return (
    <main>
      <AppHeader />

      <div className="px-5 space-y-5">
        <StreakBanner
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          streak={streak?.currentStreak ?? 0}
          completionPct={streak?.todayCompletionPct ?? 0}
          reminders={reminders}
        />

        <FilterBar />

        <RemindersList reminders={reminders} isLoading={isLoading} dateKey={dateKey} onCreateFirst={openCreateForm} />
      </div>

      <FAB onClick={openCreateForm} />
      <ReminderFormDialog />
    </main>
  );
}
