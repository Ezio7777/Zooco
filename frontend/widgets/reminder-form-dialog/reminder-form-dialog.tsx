"use client";

import { useState } from "react";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog } from "@/shared/ui/dialog";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { ReminderForm } from "@/features/reminder-crud/ui/reminder-form";
import { useUIStore } from "@/shared/hooks/use-ui-store";
import { useReminder } from "@/entities/reminder/api/use-reminder";
import {
  useCreateReminder,
  useUpdateReminder,
  useDeleteReminder,
} from "@/features/reminder-crud/model/use-reminder-mutations";
import { ReminderFormSchema } from "@/entities/reminder/model/schema";
import { toast } from "@/shared/ui/toast-store";

export function ReminderFormDialog() {
  const { isFormOpen, editingReminderId, closeForm } = useUIStore();
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: existing, isLoading: loadingExisting } = useReminder(editingReminderId);
  const createReminder = useCreateReminder();
  const updateReminder = useUpdateReminder();
  const deleteReminder = useDeleteReminder();

  const isEditing = Boolean(editingReminderId);

  function handleSubmit(values: ReminderFormSchema) {
    if (isEditing && editingReminderId) {
      updateReminder.mutate(
        { id: editingReminderId, values },
        {
          onSuccess: () => {
            toast.success("Reminder updated");
            // Forces all active screen data to refresh
            queryClient.invalidateQueries();
            closeForm();
          },
          onError: () => toast.error("Couldn't save — will retry when you're back online"),
        }
      );
    } else {
      createReminder.mutate(values, {
        onSuccess: () => {
          toast.success("Reminder created");
          // Forces all active screen data to refresh
          queryClient.invalidateQueries();
          closeForm();
        },
        onError: () => toast.error("Couldn't save — will retry when you're back online"),
      });
    }
  }

  function handleDelete() {
    if (!editingReminderId) return;
    deleteReminder.mutate(editingReminderId, {
      onSuccess: () => {
        toast.success("Reminder deleted");
        // Forces all active screen data to refresh
        queryClient.invalidateQueries();
        setConfirmDeleteOpen(false);
        closeForm();
      },
      onError: () => toast.error("Couldn't delete — will retry when you're back online"),
    });
  }

  return (
    <>
      <Dialog open={isFormOpen} onClose={closeForm} title={isEditing ? "Edit Reminder" : "Add Reminder"}>
        {isEditing && loadingExisting ? (
          <div className="py-10 text-center text-sm text-ink-muted">Loading reminder...</div>
        ) : (
          <ReminderForm
            key={editingReminderId ?? "create"}
            defaultValues={
              existing
                ? {
                    petId: existing.petId,
                    categoryId: existing.categoryId,
                    title: existing.title,
                    notes: existing.notes ?? "",
                    startDate: format(new Date(existing.startDate), "yyyy-MM-dd"),
                    endDate: existing.endDate ? format(new Date(existing.endDate), "yyyy-MM-dd") : undefined,
                    reminderTime: existing.reminderTime,
                    frequency: existing.frequency,
                    customDays: existing.customDays ? existing.customDays.split(",").map(Number) : undefined,
                  }
                : undefined
            }
            onSubmit={handleSubmit}
            onDelete={isEditing ? () => setConfirmDeleteOpen(true) : undefined}
            isSubmitting={createReminder.isPending || updateReminder.isPending}
          />
        )}
      </Dialog>

      <ConfirmDialog
        open={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete reminder?"
        description="This can't be undone. Past completion history for this reminder will be kept for your streak record."
        isLoading={deleteReminder.isPending}
      />
    </>
  );
}