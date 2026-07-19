"use client";

import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Plus } from "lucide-react";
import { reminderFormSchema, ReminderFormSchema } from "@/entities/reminder/model/schema";
import { usePets } from "@/entities/pet/api/use-pets";
import { useCategories } from "@/entities/category/api/use-categories";
import { FieldWrapper, Input, Select, Textarea } from "@/shared/ui/form-fields";
import { Button } from "@/shared/ui/button";
import { format } from "date-fns";

interface ReminderFormProps {
  defaultValues?: Partial<ReminderFormSchema>;
  onSubmit: (values: ReminderFormSchema) => void;
  onDelete?: () => void;
  isSubmitting?: boolean;
}

export function ReminderForm({ defaultValues, onSubmit, onDelete, isSubmitting }: ReminderFormProps) {
  const { data: pets, isLoading: petsLoading } = usePets();
  const { data: categories, isLoading: categoriesLoading } = useCategories();
  const [showNotes, setShowNotes] = useState(Boolean(defaultValues?.notes));
  const [showEndDate, setShowEndDate] = useState(Boolean(defaultValues?.endDate));

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<ReminderFormSchema>({
    resolver: zodResolver(reminderFormSchema),
    defaultValues: {
      petId: "",
      categoryId: "",
      title: "",
      notes: "",
      startDate: format(new Date(), "yyyy-MM-dd"),
      reminderTime: "09:00",
      frequency: "DAILY",
      ...defaultValues,
    },
  });

  const title = watch("title");

  useEffect(() => {
    if (pets && pets.length > 0 && !defaultValues?.petId) {
      // no-op: leave empty so the person makes an explicit, informed choice
    }
  }, [pets, defaultValues]);

  return (
    <form id="reminder-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <FieldWrapper label="Select Pet" error={errors.petId?.message} htmlFor="petId">
          <Select id="petId" disabled={petsLoading} error={Boolean(errors.petId)} {...register("petId")}>
            <option value="">Choose...</option>
            {pets?.map((pet) => (
              <option key={pet.id} value={pet.id}>
                {pet.emoji} {pet.name}
              </option>
            ))}
          </Select>
        </FieldWrapper>

        <FieldWrapper label="Select Category" error={errors.categoryId?.message} htmlFor="categoryId">
          <Select id="categoryId" disabled={categoriesLoading} error={Boolean(errors.categoryId)} {...register("categoryId")}>
            <option value="">Choose...</option>
            {categories?.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </Select>
        </FieldWrapper>
      </div>

      <div className="rounded-2xl border border-ink/8 dark:border-white/8 p-4 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted dark:text-ink-muted-dark">Reminder Info</p>

        <FieldWrapper label="Set a reminder for..." error={errors.title?.message} htmlFor="title">
          <div className="relative">
            <Input id="title" placeholder="Type here..." maxLength={100} error={Boolean(errors.title)} {...register("title")} />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-ink-muted dark:text-ink-muted-dark">
              {title?.length ?? 0}/100
            </span>
          </div>
        </FieldWrapper>

        <AnimatePresence initial={false}>
          {showNotes ? (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
              <FieldWrapper label="Notes (optional)" error={errors.notes?.message} htmlFor="notes">
                <Textarea id="notes" rows={2} placeholder="Anything worth remembering..." {...register("notes")} />
              </FieldWrapper>
            </motion.div>
          ) : (
            <button
              type="button"
              onClick={() => setShowNotes(true)}
              className="flex items-center gap-1 text-sm font-medium text-brand-600 dark:text-brand-300"
            >
              <Plus className="h-3.5 w-3.5" /> Add Notes (Optional)
            </button>
          )}
        </AnimatePresence>
      </div>

      <div className="rounded-2xl border border-ink/8 dark:border-white/8 p-4 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted dark:text-ink-muted-dark">Reminder Settings</p>

        <FieldWrapper label="Start Date" error={errors.startDate?.message} htmlFor="startDate">
          <Input id="startDate" type="date" error={Boolean(errors.startDate)} {...register("startDate")} />
        </FieldWrapper>

        <AnimatePresence initial={false}>
          {showEndDate ? (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
              <FieldWrapper label="End Date" error={errors.endDate?.message} htmlFor="endDate">
                <Input id="endDate" type="date" {...register("endDate")} />
              </FieldWrapper>
            </motion.div>
          ) : (
            <button
              type="button"
              onClick={() => setShowEndDate(true)}
              className="flex items-center gap-1 text-sm font-medium text-brand-600 dark:text-brand-300"
            >
              <Plus className="h-3.5 w-3.5" /> Add End Date
            </button>
          )}
        </AnimatePresence>

        <FieldWrapper label="Reminder Time" error={errors.reminderTime?.message} htmlFor="reminderTime">
          <Input id="reminderTime" type="time" error={Boolean(errors.reminderTime)} {...register("reminderTime")} />
        </FieldWrapper>

        <FieldWrapper
          label="Reminder Frequency"
          hint="How often should this repeat?"
          error={errors.frequency?.message}
          htmlFor="frequency"
        >
          <div className="relative">
            <Select id="frequency" className="pr-9" error={Boolean(errors.frequency)} {...register("frequency")}>
              <option value="DAILY">Everyday</option>
              <option value="WEEKLY">Weekly</option>
              <option value="CUSTOM_DAYS">Custom days</option>
            </Select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          </div>
        </FieldWrapper>

        <Controller
          control={control}
          name="customDays"
          render={({ field }) =>
            watch("frequency") === "CUSTOM_DAYS" ? (
              <div className="flex gap-1.5">
                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((label, idx) => {
                  const active = field.value?.includes(idx);
                  return (
                    <button
                      type="button"
                      key={label}
                      onClick={() => {
                        const set = new Set(field.value ?? []);
                        active ? set.delete(idx) : set.add(idx);
                        field.onChange(Array.from(set).sort());
                      }}
                      className={`h-8 w-8 rounded-full text-xs font-semibold transition-colors ${
                        active ? "bg-brand-500 text-white" : "bg-ink/6 dark:bg-white/8 text-ink-muted"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            ) : (
              <></>
            )
          }
        />
      </div>

      {onDelete && (
        <button type="button" onClick={onDelete} className="text-sm font-medium text-category-rose">
          Delete this reminder
        </button>
      )}

      <Button type="submit" className="w-full" isLoading={isSubmitting}>
        Save
      </Button>
    </form>
  );
}
