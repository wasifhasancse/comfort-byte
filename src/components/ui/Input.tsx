import React from "react";
import { cn } from "@/lib/format";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Input({ label, hint, error, className, id, ...props }: InputProps) {
  const inputId = id ?? props.name;
  return (
    <div className="w-full space-y-1.5">
      {label ? (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-ink"
        >
          {label}
          {props.required ? <span className="ml-0.5 text-brand">*</span> : null}
        </label>
      ) : null}
      <input
        id={inputId}
        aria-invalid={error ? true : props["aria-invalid"]}
        className={cn(
          "h-10.5 w-full rounded-input border bg-bg px-3.5 text-sm text-ink placeholder:text-ink-muted transition-colors duration-150 focus:border-brand focus:outline-none disabled:bg-surface disabled:opacity-60",
          error ? "border-brand" : "border-border-strong",
          className
        )}
        {...props}
      />
      {error ? (
        <p className="text-xs text-brand">{error}</p>
      ) : hint ? (
        <p className="text-[11px] leading-snug text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Textarea({ label, hint, error, className, id, ...props }: TextareaProps) {
  const areaId = id ?? props.name;
  return (
    <div className="w-full space-y-1.5">
      {label ? (
        <label htmlFor={areaId} className="block text-xs font-semibold text-ink">
          {label}
          {props.required ? <span className="ml-0.5 text-brand">*</span> : null}
        </label>
      ) : null}
      <textarea
        id={areaId}
        className={cn(
          "min-h-24 w-full rounded-input border bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted transition-colors duration-150 focus:border-brand focus:outline-none",
          error ? "border-brand" : "border-border-strong",
          className
        )}
        {...props}
      />
      {error ? (
        <p className="text-xs text-brand">{error}</p>
      ) : hint ? (
        <p className="text-[11px] leading-snug text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
}
