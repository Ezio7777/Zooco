"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/shared/lib/api-client";
import { drainQueue, QueuedMutation } from "@/shared/lib/dexie/db";
import { reminderKeys } from "@/entities/reminder/api/query-keys";

async function replay(mutation: QueuedMutation) {
  switch (mutation.type) {
    case "create":
      await apiClient.post("/reminders", mutation.payload);
      return;
    case "update":
      await apiClient.put(`/reminders/${mutation.reminderId}`, mutation.payload);
      return;
    case "delete":
      await apiClient.delete(`/reminders/${mutation.reminderId}`);
      return;
    case "complete":
      await apiClient.patch(`/reminders/${mutation.reminderId}/complete`, mutation.payload);
      return;
    case "uncomplete":
      await apiClient.patch(`/reminders/${mutation.reminderId}/uncomplete`, mutation.payload);
      return;
  }
}

// Background sync: whenever the browser regains connectivity, replay every
// queued write in order, then invalidate so the UI reconciles with the server.
// Deliberately does NOT run on mount even if already online — only the
// browser's `online` event (an actual reconnect) triggers a sync pass.
export function useSyncQueue() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const handleOnline = async () => {
      const replayed = await drainQueue(replay);
      if (replayed > 0) {
        queryClient.invalidateQueries({ queryKey: reminderKeys.all });
        queryClient.invalidateQueries({ queryKey: reminderKeys.streak });
      }
    };

    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, [queryClient]);
}
