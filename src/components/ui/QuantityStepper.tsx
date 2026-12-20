"use client";

import React from "react";
import { FiMinus, FiPlus } from "react-icons/fi";
import { cn } from "@/lib/format";

interface QuantityStepperProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
  size?: "sm" | "md";
  className?: string;
}

export function QuantityStepper({
  value,
  min = 1,
  max = 99,
  onChange,
  size = "md",
  className,
}: QuantityStepperProps) {
  const height = size === "sm" ? "h-8" : "h-10.5";
  const btnW = size === "sm" ? "w-8" : "w-10";

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-input border border-border-strong bg-bg",
        height,
        className
      )}
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className={cn(
          "flex h-full items-center justify-center text-ink transition-colors hover:bg-surface disabled:opacity-40 disabled:cursor-not-allowed rounded-l-input cursor-pointer",
          btnW
        )}
      >
        <FiMinus aria-hidden="true" className="h-3.5 w-3.5" />
      </button>
      <span
        aria-live="polite"
        className={cn(
          "min-w-8 text-center text-sm font-semibold text-ink select-none",
          size === "sm" && "min-w-7 text-xs"
        )}
      >
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className={cn(
          "flex h-full items-center justify-center text-ink transition-colors hover:bg-surface disabled:opacity-40 disabled:cursor-not-allowed rounded-r-input cursor-pointer",
          btnW
        )}
      >
        <FiPlus aria-hidden="true" className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
