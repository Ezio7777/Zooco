"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function AppHeader() {
  const { resolvedTheme, setTheme } = useTheme();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="flex items-center justify-between px-5 pt-6 pb-2">
      <div>
        <p className="text-xs font-medium text-ink-muted dark:text-ink-muted-dark">
          welcome back
        </p>

        <h1 className="font-display text-xl font-bold text-ink dark:text-ink-dark">
          daily reminders
        </h1>
      </div>

      <button
        onClick={() => {
          if (!mounted) return;
          setTheme(resolvedTheme === "dark" ? "light" : "dark");
        }}
        aria-label={
          !mounted
            ? "Toggle theme"
            : resolvedTheme === "dark"
            ? "Switch to light mode"
            : "Switch to dark mode"
        }
        className="flex h-10 w-10 items-center justify-center rounded-full bg-surface dark:bg-surface-dark shadow-soft text-ink-muted hover:text-brand-500 focus-visible:outline-none"
      >
        {!mounted ? (
          <Moon className="h-4.5 w-4.5" />
        ) : resolvedTheme === "dark" ? (
          <Sun className="h-4.5 w-4.5" />
        ) : (
          <Moon className="h-4.5 w-4.5" />
        )}
      </button>
    </header>
  );
}