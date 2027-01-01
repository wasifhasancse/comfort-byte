"use client";

import React, { useRef } from "react";
import { FiSearch, FiX } from "react-icons/fi";
import { cn } from "@/lib/format";

interface SearchInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size" | "value" | "onChange"> {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  pill?: boolean;
  size?: "sm" | "md" | "lg";
  containerClassName?: string;
  withSubmitButton?: boolean;
  submitAriaLabel?: string;
  clearAriaLabel?: string;
}

const SIZE_MAP = {
  sm: {
    height: "h-9.5",
    text: "text-xs",
    icon: "h-3.5 w-3.5",
    clearBtn: "h-6 w-6",
    clearIcon: "h-3.5 w-3.5",
    submitW: "w-11",
    padLeft: "pl-3.5",
    padLeftIcon: "pl-9",
  },
  md: {
    height: "h-10",
    text: "text-sm",
    icon: "h-4 w-4",
    clearBtn: "h-6.5 w-6.5",
    clearIcon: "h-3.5 w-3.5",
    submitW: "w-12",
    padLeft: "pl-4",
    padLeftIcon: "pl-9.5",
  },
  lg: {
    height: "h-10.5",
    text: "text-sm",
    icon: "h-4.5 w-4.5",
    clearBtn: "h-7 w-7",
    clearIcon: "h-4 w-4",
    submitW: "w-14",
    padLeft: "pl-5",
    padLeftIcon: "pl-10",
  },
};

export function SearchInput({
  value,
  onChange,
  onClear,
  pill = false,
  size = "md",
  containerClassName,
  className,
  withSubmitButton = false,
  submitAriaLabel = "Submit search",
  clearAriaLabel = "Clear search",
  placeholder = "Search...",
  disabled,
  ...props
}: SearchInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const sz = SIZE_MAP[size];

  const handleClear = () => {
    onChange("");
    onClear?.();
    inputRef.current?.focus();
  };

  return (
    <div
      className={cn(
        "group relative flex w-full items-center border border-border-strong bg-surface/60 transition-colors duration-150 focus-within:border-brand focus-within:bg-bg overflow-hidden",
        pill ? "rounded-full" : "rounded-input",
        disabled ? "opacity-60 cursor-not-allowed bg-surface" : "",
        containerClassName
      )}
    >
      {!withSubmitButton ? (
        <FiSearch
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted transition-colors group-focus-within:text-brand",
            sz.icon
          )}
        />
      ) : null}

      <input
        ref={inputRef}
        type="search"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          "min-w-0 flex-1 bg-transparent text-ink placeholder:text-ink-muted focus:outline-none disabled:cursor-not-allowed",
          sz.height,
          sz.text,
          withSubmitButton ? sz.padLeft : sz.padLeftIcon,
          value ? "pr-2" : "pr-3.5",
          className
        )}
        {...props}
      />

      {value && !disabled ? (
        <button
          type="button"
          onClick={handleClear}
          aria-label={clearAriaLabel}
          className={cn(
            "inline-flex shrink-0 items-center justify-center rounded-full border border-transparent bg-surface-alt/80 text-ink-secondary transition-colors hover:border-border hover:bg-bg hover:text-ink cursor-pointer",
            withSubmitButton ? "mr-1.5" : "mr-2",
            sz.clearBtn
          )}
        >
          <FiX aria-hidden="true" className={sz.clearIcon} />
        </button>
      ) : null}

      {withSubmitButton ? (
        <button
          type="submit"
          aria-label={submitAriaLabel}
          disabled={disabled}
          className={cn(
            "inline-flex shrink-0 items-center justify-center bg-brand text-on-brand transition-colors hover:bg-brand-hover cursor-pointer disabled:opacity-60",
            sz.height,
            sz.submitW
          )}
        >
          <FiSearch aria-hidden="true" className={sz.icon} />
        </button>
      ) : null}
    </div>
  );
}
