import React from "react";
import Link from "next/link";
import { cn } from "@/lib/format";

interface LogoProps {
  inverse?: boolean;
  className?: string;
}

export function Logo({ inverse = false, className }: LogoProps) {
  return (
    <Link
      href="/"
      aria-label="AI Automotive Home"
      className={cn("inline-flex items-center gap-2.5 shrink-0", className)}
    >
      {/* Clean geometric emblem */}
      <span
        aria-hidden="true"
        className={cn(
          "relative flex h-8.5 w-8.5 sm:h-10 sm:w-10 items-center justify-center rounded-full border-2 font-extrabold tracking-tighter text-sm sm:text-base leading-none",
          inverse
            ? "border-ink-inverse/60 bg-surface-dark-alt text-ink-inverse"
            : "border-ink text-ink bg-surface"
        )}
      >
        <span className="italic">
          <span className="text-brand">A</span>
          <span>I</span>
        </span>
      </span>

      <span className="flex flex-col leading-none">
        <span className="flex items-baseline gap-1 text-sm sm:text-base md:text-lg font-extrabold tracking-tight italic">
          <span className="text-brand">AI</span>
          <span className={inverse ? "text-ink-inverse" : "text-ink"}>
            AUTOMOTIVE
          </span>
        </span>
        <span
          className={cn(
            "mt-0.5 hidden sm:flex items-center gap-1.5 text-[10px] font-medium tracking-wide",
            inverse ? "text-ink-inverse-muted" : "text-ink-muted"
          )}
        >
          <span className={cn("h-px w-3", inverse ? "bg-ink-inverse-muted/60" : "bg-border-strong")} />
          <span>Powered by Quality</span>
          <span className={cn("h-px w-3", inverse ? "bg-ink-inverse-muted/60" : "bg-border-strong")} />
        </span>
      </span>
    </Link>
  );
}
