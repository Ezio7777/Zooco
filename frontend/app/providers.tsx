"use client";

import { useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { QueryClient } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { useSyncQueue } from "@/shared/hooks/use-sync-queue";
import { Toaster } from "@/shared/ui/toaster";
import { OfflineBanner } from "@/shared/ui/offline-banner";

function AppEffects({ children }: { children: React.ReactNode }) {
  useSyncQueue();

  return (
    <>
      <OfflineBanner />
      {children}
      <Toaster />
    </>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <QueryClientProvider client={queryClient}>
        <AppEffects>{children}</AppEffects>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
