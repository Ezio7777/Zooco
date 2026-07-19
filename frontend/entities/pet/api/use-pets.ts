import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/shared/lib/api-client";
import { cachePets, getCachedPets } from "@/shared/lib/dexie/db";
import { Pet } from "@/entities/reminder/model/types";

export const petsQueryKey = ["pets"] as const;

async function fetchPets(): Promise<Pet[]> {
  const res = await apiClient.get<{ data: Pet[] }>("/pets");
  return res.data;
}

export function usePets() {
  const queryClient = useQueryClient();

  // One-shot IndexedDB hydration on mount — seeds the cache so first paint
  // has data immediately; the query below still runs its own independent
  // network fetch and is what actually keeps this fresh.
  useEffect(() => {
    let cancelled = false;
    getCachedPets().then((cached) => {
      if (cancelled || cached.length === 0) return;
      if (queryClient.getQueryData(petsQueryKey) === undefined) {
        queryClient.setQueryData(petsQueryKey, cached);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [queryClient]);

  return useQuery({
    queryKey: petsQueryKey,
    queryFn: async () => {
      try {
        const fresh = await fetchPets();
        await cachePets(fresh);
        return fresh;
      } catch (err) {
        const cached = await getCachedPets();
        if (cached.length > 0) return cached;
        throw err;
      }
    },
    staleTime: 1000 * 60 * 10,
  });
}
