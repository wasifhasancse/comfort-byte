"use client";

import React from "react";
import { cn } from "@/lib/format";

interface TooltipProps {
  label: string;
  side?: "top" | "bottom";
  align?: "center" | "end";
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * Clean flat CSS tooltip shown on desktop hover and keyboard focus.
 */
export function Tooltip({
  label,
  side = "top",
  align = "center",
  disabled = false,
  className,
  children,
}: TooltipProps) {
  return (
    <span className={cn("group/tooltip relative inline-flex", className)}>
      {children}
      {!disabled ? (
        <span
          role="tooltip"
          className={cn(
            "pointer-events-none hidden sm:block absolute z-50 whitespace-nowrap rounded-btn border border-surface-dark bg-surface-dark px-2.5 py-1 text-[11px] font-medium text-ink-inverse opacity-0 transition-opacity duration-150 group-hover/tooltip:opacity-100 group-focus-within/tooltip:opacity-100",
            align === "end" ? "right-0" : "left-1/2 -translate-x-1/2",
            side === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5"
          )}
        >
          {label}
        </span>
      ) : null}
    </span>
  );
}
