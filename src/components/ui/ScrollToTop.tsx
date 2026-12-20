"use client";

import React, { useEffect, useState } from "react";
import { FiArrowUp } from "react-icons/fi";
import { Tooltip } from "@/components/ui/Tooltip";
import { cn } from "@/lib/format";

const RADIUS = 22;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function ScrollToTop({ inline = false }: { inline?: boolean }) {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setVisible(scrollTop > 320);
      setProgress(docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  if (!visible) return null;

  const handleClick = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const dashOffset = CIRCUMFERENCE * (1 - progress);

  return (
    <div
      className={cn(
        "no-print",
        inline ? "inline-flex" : "fixed bottom-[4.75rem] right-4 sm:bottom-[5rem] sm:right-5 z-40"
      )}
    >
      <Tooltip label="Back to top" side="top" align="end">
        <button
          type="button"
          onClick={handleClick}
          aria-label="Scroll back to top"
          className="relative inline-flex h-12 w-12 items-center justify-center rounded-full bg-bg text-ink shadow-subtle hover:text-brand transition-colors cursor-pointer"
        >
          <svg
            aria-hidden="true"
            className="absolute inset-0 h-12 w-12 -rotate-90"
            viewBox="0 0 48 48"
          >
            <circle
              cx="24"
              cy="24"
              r={RADIUS}
              fill="none"
              stroke="var(--color-border)"
              strokeWidth="2.5"
            />
            <circle
              cx="24"
              cy="24"
              r={RADIUS}
              fill="none"
              stroke="var(--color-brand)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <FiArrowUp aria-hidden="true" className="relative z-10 h-5 w-5" />
        </button>
      </Tooltip>
    </div>
  );
}
