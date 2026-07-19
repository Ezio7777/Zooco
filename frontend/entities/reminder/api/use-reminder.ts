import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/shared/lib/api-client";

interface ReminderDefinition {
  id: string;
  petId: string;
  categoryId: string;
  title: string;
  notes?: string | null;
  startDate: string;
  endDate?: string | null;
  reminderTime: string;
  frequency: "DAILY" | "WEEKLY" | "CUSTOM_DAYS";
  customDays?: string | null;
}

export function useReminder(id: string | null) {
  return useQuery({
    queryKey: ["reminder", id],
    queryFn: async () => {
      const res = await apiClient.get<{ data: ReminderDefinition }>(`/reminders/${id}`);
      return res.data;
    },
    enabled: Boolean(id),
  });
}
