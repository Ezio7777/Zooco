"use client";

import { InputHTMLAttributes, forwardRef, TextareaHTMLAttributes } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/shared/lib/utils";

interface FieldWrapperProps {
  label?: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  htmlFor?: string;
}

export function FieldWrapper({ label, error, hint, children, htmlFor }: FieldWrapperProps) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={htmlFor} className="text-sm font-medium text-ink/80 dark:text-ink-dark/80">
          {label}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-ink-muted dark:text-ink-muted-dark">{hint}</p>}
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -4, height: 0 }}
            transition={{ duration: 0.18 }}
            className="text-xs font-medium text-category-rose"
            role="alert"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({ className, error, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "h-11 w-full rounded-xl border bg-surface dark:bg-surface-dark px-3.5 text-sm text-ink dark:text-ink-dark placeholder:text-ink-muted dark:placeholder:text-ink-muted-dark transition-colors",
      "border-ink/12 dark:border-white/12 focus:border-brand-500 focus-visible:outline-none focus:ring-2 focus:ring-brand-500/20",
      error && "border-category-rose focus:border-category-rose focus:ring-category-rose/20",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, error, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "w-full rounded-xl border bg-surface dark:bg-surface-dark px-3.5 py-2.5 text-sm text-ink dark:text-ink-dark placeholder:text-ink-muted dark:placeholder:text-ink-muted-dark transition-colors resize-none",
      "border-ink/12 dark:border-white/12 focus:border-brand-500 focus-visible:outline-none focus:ring-2 focus:ring-brand-500/20",
      error && "border-category-rose focus:border-category-rose focus:ring-category-rose/20",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(({ className, error, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "h-11 w-full rounded-xl border bg-surface dark:bg-surface-dark px-3.5 text-sm text-ink dark:text-ink-dark transition-colors appearance-none",
      "border-ink/12 dark:border-white/12 focus:border-brand-500 focus-visible:outline-none focus:ring-2 focus:ring-brand-500/20",
      error && "border-category-rose focus:border-category-rose",
      className
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";
