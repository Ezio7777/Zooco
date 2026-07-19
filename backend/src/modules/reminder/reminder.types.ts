// Prisma has no native enum support on SQLite (see schema.prisma for the
// full rationale), so `Frequency` is a plain `String` column in the DB.
// This literal union is the app-level type that replaces the old
// Prisma-generated `Frequency` enum everywhere in the codebase.
export const FREQUENCY_VALUES = ["DAILY", "WEEKLY", "CUSTOM_DAYS"] as const;

export type Frequency = (typeof FREQUENCY_VALUES)[number];

export function isFrequency(value: string): value is Frequency {
  return (FREQUENCY_VALUES as readonly string[]).includes(value);
}
