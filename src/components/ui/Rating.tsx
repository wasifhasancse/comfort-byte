import React from "react";
import { FaStar, FaStarHalfAlt, FaRegStar } from "react-icons/fa";
import { cn } from "@/lib/format";

interface RatingProps {
  value: number;
  count?: number;
  compact?: boolean;
  className?: string;
}

export function Rating({ value, count, compact = false, className }: RatingProps) {
  const safe = Math.max(0, Math.min(5, value));
  return (
    <div className={cn("inline-flex items-center gap-1.5", className)}>
      {compact ? (
        <FaStar aria-hidden="true" className="h-3.5 w-3.5 text-rating shrink-0" />
      ) : (
        <span className="inline-flex items-center gap-0.5" aria-label={`${safe} out of 5 stars`}>
          {[1, 2, 3, 4, 5].map((star) => {
            if (safe >= star) {
              return <FaStar key={star} aria-hidden="true" className="h-3.5 w-3.5 text-rating" />;
            }
            if (safe >= star - 0.5) {
              return <FaStarHalfAlt key={star} aria-hidden="true" className="h-3.5 w-3.5 text-rating" />;
            }
            return <FaRegStar key={star} aria-hidden="true" className="h-3.5 w-3.5 text-border-strong" />;
          })}
        </span>
      )}
      <span className="text-xs font-medium text-ink">{safe.toFixed(1)}</span>
      {typeof count === "number" ? (
        <span className="text-xs text-ink-muted">
          ({count.toLocaleString("en-US")}{compact ? "" : " reviews"})
        </span>
      ) : null}
    </div>
  );
}
