"use client";

import React, { useState } from "react";
import { FaStar } from "react-icons/fa";
import { cn } from "@/lib/format";

const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

interface RatingPickerProps {
  value: number;
  onChange: (value: number) => void;
  label?: string;
  size?: "md" | "lg";
}

export function RatingPicker({
  value,
  onChange,
  label = "Your Rating",
  size = "lg",
}: RatingPickerProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const active = hovered ?? value;
  const iconClass = size === "lg" ? "h-7 w-7" : "h-6 w-6";

  return (
    <div className="space-y-1.5">
      {label ? (
        <p className="text-xs font-semibold text-ink">
          {label}
          <span className="ml-0.5 text-brand">*</span>
        </p>
      ) : null}
      <div
        role="radiogroup"
        aria-label={label || "Star rating"}
        onMouseLeave={() => setHovered(null)}
        className="inline-flex flex-wrap items-center gap-3 rounded-card border border-border bg-surface px-3.5 py-2.5"
      >
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => {
            const selected = value === star;
            const filled = star <= active;
            return (
              <button
                key={star}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={`${star} star${star > 1 ? "s" : ""} — ${RATING_LABELS[star]}`}
                onMouseEnter={() => setHovered(star)}
                onFocus={() => setHovered(star)}
                onBlur={() => setHovered(null)}
                onClick={() => onChange(star)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-btn transition-colors hover:bg-bg cursor-pointer"
              >
                <FaStar
                  aria-hidden="true"
                  className={cn(
                    iconClass,
                    "transition-colors",
                    filled ? "text-rating" : "text-border-strong"
                  )}
                />
              </button>
            );
          })}
        </div>
        <div className="border-l border-border pl-3 text-xs leading-tight min-w-[6.5rem]">
          <p className="font-bold text-ink">{active} / 5 Stars</p>
          <p className="text-[11px] text-ink-muted">{RATING_LABELS[active] ?? ""}</p>
        </div>
      </div>
    </div>
  );
}
