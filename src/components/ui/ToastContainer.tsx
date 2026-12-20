"use client";

import React from "react";
import { FiX } from "react-icons/fi";
import { useStore } from "@/components/providers/StoreProvider";
import { cn } from "@/lib/format";

export function ToastContainer() {
  const { toasts, dismissToast } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 left-4 right-4 sm:bottom-5 sm:left-1/2 sm:right-auto z-50 flex sm:-translate-x-1/2 flex-col gap-2 sm:w-full max-w-sm pointer-events-none no-print"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            "pointer-events-auto flex items-center justify-between gap-3 rounded-btn border px-4 py-2.5 text-sm font-medium",
            toast.type === "error"
              ? "border-brand-border bg-brand-soft text-brand"
              : toast.type === "info"
                ? "border-border-strong bg-bg text-ink"
                : "border-surface-dark bg-surface-dark text-ink-inverse"
          )}
        >
          <span className="truncate">{toast.message}</span>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => dismissToast(toast.id)}
            className="shrink-0 opacity-75 hover:opacity-100 cursor-pointer"
          >
            <FiX aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
