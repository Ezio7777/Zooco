import { format, parse } from "date-fns";
import { Frequency } from "@/entities/reminder/model/types";

export function formatTime12h(time24: string): string {
  const parsed = parse(time24, "HH:mm", new Date());
  return format(parsed, "h:mm a");
}

export const FREQUENCY_LABEL: Record<Frequency, string> = {
  DAILY: "Everyday",
  WEEKLY: "Weekly",
  CUSTOM_DAYS: "Custom days",
};

export const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
