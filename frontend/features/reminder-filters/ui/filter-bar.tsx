"use client";

import { Search, X } from "lucide-react";
import { useFilterStore } from "@/features/reminder-filters/model/filter-store";
import { usePets } from "@/entities/pet/api/use-pets";
import { useCategories } from "@/entities/category/api/use-categories";
import { Select } from "@/shared/ui/form-fields";

export function FilterBar() {
  const { petId, categoryId, status, q, setPet, setCategory, setStatus, setQuery } = useFilterStore();
  const { data: pets } = usePets();
  const { data: categories } = useCategories();

  return (
    <div className="space-y-2.5">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted dark:text-ink-muted-dark" />
        <input
          value={q}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search reminders..."
          aria-label="Search reminders"
          className="h-11 w-full rounded-xl border border-ink/12 dark:border-white/12 bg-surface dark:bg-surface-dark pl-9 pr-9 text-sm placeholder:text-ink-muted dark:placeholder:text-ink-muted-dark focus:border-brand-500 focus-visible:outline-none focus:ring-2 focus:ring-brand-500/20"
        />
        {q && (
          <button
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 hover:bg-ink/8 dark:hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5 text-ink-muted" />
          </button>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        <Select
          value={petId ?? ""}
          onChange={(e) => setPet(e.target.value || undefined)}
          aria-label="Filter by pet"
          className="w-auto min-w-[110px] shrink-0"
        >
          <option value="">All pets</option>
          {pets?.map((pet) => (
            <option key={pet.id} value={pet.id}>
              {pet.emoji} {pet.name}
            </option>
          ))}
        </Select>

        <Select
          value={categoryId ?? ""}
          onChange={(e) => setCategory(e.target.value || undefined)}
          aria-label="Filter by category"
          className="w-auto min-w-[120px] shrink-0"
        >
          <option value="">All categories</option>
          {categories?.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </Select>

        <Select
          value={status}
          onChange={(e) => setStatus(e.target.value as typeof status)}
          aria-label="Filter by completion status"
          className="w-auto min-w-[110px] shrink-0"
        >
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </Select>
      </div>
    </div>
  );
}
