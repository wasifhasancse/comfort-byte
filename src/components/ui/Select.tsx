import React from "react";
import { FiChevronDown } from "react-icons/fi";
import { cn } from "@/lib/format";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Select({
  label,
  hint,
  error,
  className,
  id,
  children,
  ...props
}: SelectProps) {
  const selectId = id ?? props.name;
  return (
    <div className="w-full space-y-1.5">
      {label ? (
        <label htmlFor={selectId} className="block text-xs font-semibold text-ink">
          {label}
          {props.required ? <span className="ml-0.5 text-brand">*</span> : null}
        </label>
      ) : null}
      <div className="relative">
        <select
          id={selectId}
          className={cn(
            "h-10.5 w-full appearance-none rounded-input border bg-bg pl-3.5 pr-9 text-sm text-ink transition-colors duration-150 focus:border-brand focus:outline-none disabled:bg-surface disabled:text-ink-muted disabled:cursor-not-allowed",
            error ? "border-brand" : "border-border-strong",
            className
          )}
          {...props}
        >
          {children}
        </select>
        <FiChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
        />
      </div>
      {error ? (
        <p className="text-xs text-brand">{error}</p>
      ) : hint ? (
        <p className="text-[11px] leading-snug text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
}
