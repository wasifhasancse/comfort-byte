import React from "react";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { cn } from "@/lib/format";

interface SectionHeadingProps {
  title: string;
  actionLabel?: string;
  actionHref?: string;
  showAccentLine?: boolean;
  className?: string;
}

export function SectionHeading({
  title,
  actionLabel,
  actionHref,
  showAccentLine = true,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("flex items-center justify-between gap-4 mb-5", className)}>
      <div className="flex items-center gap-3 min-w-0">
        <h2 className="section-title font-bold text-ink truncate">{title}</h2>
        {showAccentLine ? (
          <span
            aria-hidden="true"
            className="hidden sm:inline-block h-0.5 w-8 rounded-full bg-brand shrink-0"
          />
        ) : null}
      </div>
      {actionLabel && actionHref ? (
        <Link
          href={actionHref}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-brand transition-colors duration-150 shrink-0"
        >
          <span>{actionLabel}</span>
          <FiArrowRight aria-hidden="true" className="h-4 w-4 text-brand" />
        </Link>
      ) : null}
    </div>
  );
}
