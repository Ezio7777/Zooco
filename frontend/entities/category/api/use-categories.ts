import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/shared/lib/api-client";
import { cacheCategories, getCachedCategories } from "@/shared/lib/dexie/db";
import { Category } from "@/entities/reminder/model/types";

export const categoriesQueryKey = ["categories"] as const;

async function fetchCategories(): Promise<Category[]> {
  const res = await apiClient.get<{ data: Category[] }>("/categories");
  return res.data;
}

export function useCategories() {
  const queryClient = useQueryClient();

  useEffect(() => {
    let cancelled = false;
    getCachedCategories().then((cached) => {
      if (cancelled || cached.length === 0) return;
      if (queryClient.getQueryData(categoriesQueryKey) === undefined) {
        queryClient.setQueryData(categoriesQueryKey, cached);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [queryClient]);

  return useQuery({
    queryKey: categoriesQueryKey,
    queryFn: async () => {
      try {
        const fresh = await fetchCategories();
        await cacheCategories(fresh);
        return fresh;
      } catch (err) {
        const cached = await getCachedCategories();
        if (cached.length > 0) return cached;
        throw err;
      }
    },
    staleTime: 1000 * 60 * 10,
  });
}
