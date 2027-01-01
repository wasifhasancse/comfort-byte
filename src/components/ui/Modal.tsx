"use client";

import React, { useEffect } from "react";
import { FiX } from "react-icons/fi";
import { cn } from "@/lib/format";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  subheader?: React.ReactNode;
  maxWidth?: "md" | "lg" | "xl" | "2xl" | "3xl";
  footer?: React.ReactNode;
  bodyClassName?: string;
  children: React.ReactNode;
}

const WIDTH_CLASSES = {
  md: "max-w-md",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
  "2xl": "max-w-5xl",
  "3xl": "max-w-6xl",
};

export function Modal({
  open,
  onClose,
  title,
  description,
  icon,
  subheader,
  maxWidth = "lg",
  footer,
  bodyClassName,
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title ?? "Dialog"}
      className="fixed inset-0 z-50 flex items-center justify-center bg-surface-dark/65 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className={cn(
          "relative flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-panel border border-border bg-bg",
          WIDTH_CLASSES[maxWidth]
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border bg-bg px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            {icon ? (
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-ink">
                {icon}
              </span>
            ) : null}
            <div className="min-w-0">
              <h3 className="text-base font-bold leading-snug text-ink">
                {title ?? ""}
              </h3>
              {description ? (
                <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                  {description}
                </p>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-btn border border-transparent text-ink-secondary hover:border-border hover:bg-surface hover:text-ink transition-colors cursor-pointer"
          >
            <FiX aria-hidden="true" className="h-4.5 w-4.5" />
          </button>
        </div>
        {subheader ? (
          <div className="shrink-0 border-b border-border bg-surface">{subheader}</div>
        ) : null}
        <div className={cn("custom-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain", bodyClassName ?? "px-5 py-5 sm:px-6")}>
          {children}
        </div>
        {footer ? (
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-border bg-surface px-5 py-3.5 sm:px-6">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
