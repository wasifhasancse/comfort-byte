import React from "react";
import { cn } from "@/lib/format";

export type BadgeTone = "neutral" | "brand" | "success" | "dark" | "warning";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-surface text-ink-secondary border border-border",
  brand: "bg-brand-soft text-brand border border-brand-border",
  success: "bg-success-soft text-success border border-success/20",
  dark: "bg-surface-dark text-ink-inverse border border-surface-dark",
  warning: "bg-warning-soft text-warning border border-warning/20",
};

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}

/**
 * Plain-text badge component. Intentionally contains no icons, dots, or emojis.
 */
export function Badge({ tone = "neutral", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-badge px-2.5 py-0.5 text-[11px] font-semibold tracking-wide leading-tight whitespace-nowrap",
        TONE_CLASSES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
