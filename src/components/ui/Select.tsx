"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiCheck, FiChevronDown } from "react-icons/fi";
import { cn } from "@/lib/format";

interface SelectOptionItem {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
}

interface MenuRect {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  maxHeight: number;
}

function extractOptions(children: React.ReactNode): SelectOptionItem[] {
  const list: SelectOptionItem[] = [];
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    if (child.type === React.Fragment) {
      const fragProps = child.props as { children?: React.ReactNode };
      list.push(...extractOptions(fragProps.children));
      return;
    }
    if (child.type === "option") {
      const p = child.props as {
        value?: string | number | readonly string[];
        disabled?: boolean;
        children?: React.ReactNode;
      };
      const label =
        typeof p.children === "string" || typeof p.children === "number"
          ? String(p.children)
          : React.Children.toArray(p.children).join("");
      const value = p.value !== undefined ? String(p.value) : label;
      list.push({ value, label, disabled: Boolean(p.disabled) });
    }
  });
  return list;
}

export function Select({
  label,
  hint,
  error,
  className,
  id,
  name,
  value,
  defaultValue,
  onChange,
  disabled,
  required,
  children,
  "aria-label": ariaLabel,
}: SelectProps) {
  const reactId = useId();
  const selectId = id ?? name ?? reactId;
  const listboxId = `${selectId}-listbox`;

  const options = useMemo(() => extractOptions(children), [children]);
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<string>(() => {
    if (defaultValue !== undefined) return String(defaultValue);
    return options[0]?.value ?? "";
  });

  const currentValue = isControlled ? String(value) : internalValue;
  const selectedOption =
    options.find((opt) => opt.value === currentValue) ?? options[0] ?? null;

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuRect, setMenuRect] = useState<MenuRect | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const computeRect = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const gap = 6;
    const spaceBelow = window.innerHeight - rect.bottom - gap - 12;
    const spaceAbove = rect.top - gap - 12;
    const preferredMax = 264;
    const openUpward = spaceBelow < 180 && spaceAbove > spaceBelow;

    if (openUpward) {
      return {
        bottom: window.innerHeight - rect.top + gap,
        left: Math.max(8, Math.min(rect.left, window.innerWidth - rect.width - 8)),
        width: rect.width,
        maxHeight: Math.min(preferredMax, Math.max(120, spaceAbove)),
      };
    }
    return {
      top: rect.bottom + gap,
      left: Math.max(8, Math.min(rect.left, window.innerWidth - rect.width - 8)),
      width: rect.width,
      maxHeight: Math.min(preferredMax, Math.max(120, spaceBelow)),
    };
  }, []);

  const openMenu = useCallback(() => {
    if (disabled) return;
    const rect = computeRect();
    if (!rect) return;
    const selectedIdx = options.findIndex((o) => o.value === currentValue && !o.disabled);
    const firstEnabled = options.findIndex((o) => !o.disabled);
    setActiveIndex(selectedIdx >= 0 ? selectedIdx : Math.max(0, firstEnabled));
    setMenuRect(rect);
    setOpen(true);
  }, [disabled, computeRect, options, currentValue]);

  const closeMenu = useCallback(() => {
    setOpen(false);
  }, []);

  const selectOption = useCallback(
    (opt: SelectOptionItem) => {
      if (opt.disabled) return;
      if (!isControlled) setInternalValue(opt.value);
      if (onChange) {
        const syntheticEvent = {
          target: { value: opt.value, name: name ?? "" },
          currentTarget: { value: opt.value, name: name ?? "" },
        } as unknown as React.ChangeEvent<HTMLSelectElement>;
        onChange(syntheticEvent);
      }
      setOpen(false);
      triggerRef.current?.focus();
    },
    [isControlled, onChange, name]
  );

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      closeMenu();
    };
    const handleScrollOrResize = (e: Event) => {
      // Keep open when scrolling inside the dropdown list itself
      if (e.type === "scroll" && menuRef.current?.contains(e.target as Node)) return;
      const rect = computeRect();
      if (rect) setMenuRect(rect);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu();
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [open, closeMenu, computeRect]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openMenu();
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      let next = activeIndex;
      for (let i = 0; i < options.length; i += 1) {
        next = (next + 1) % options.length;
        if (!options[next]?.disabled) {
          setActiveIndex(next);
          break;
        }
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      let prev = activeIndex;
      for (let i = 0; i < options.length; i += 1) {
        prev = (prev - 1 + options.length) % options.length;
        if (!options[prev]?.disabled) {
          setActiveIndex(prev);
          break;
        }
      }
    } else if (e.key === "Home") {
      e.preventDefault();
      const first = options.findIndex((o) => !o.disabled);
      if (first >= 0) setActiveIndex(first);
    } else if (e.key === "End") {
      e.preventDefault();
      for (let i = options.length - 1; i >= 0; i -= 1) {
        if (!options[i]?.disabled) {
          setActiveIndex(i);
          break;
        }
      }
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const opt = options[activeIndex];
      if (opt) selectOption(opt);
    }
  };

  const canPortal = typeof document !== "undefined";

  return (
    <div className="w-full space-y-1.5">
      {label ? (
        <label htmlFor={selectId} className="block text-xs font-semibold text-ink">
          {label}
          {required ? <span className="ml-0.5 text-brand">*</span> : null}
        </label>
      ) : null}

      <div className="relative">
        {/* Hidden native input for HTML form required validation & form serialization */}
        {name || required ? (
          <input
            type="text"
            tabIndex={-1}
            aria-hidden="true"
            name={name}
            required={required}
            value={currentValue}
            onChange={() => {}}
            className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
          />
        ) : null}

        <button
          ref={triggerRef}
          id={selectId}
          type="button"
          role="combobox"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listboxId : undefined}
          aria-label={ariaLabel}
          onClick={() => (open ? closeMenu() : openMenu())}
          onKeyDown={handleKeyDown}
          className={cn(
            "flex h-10.5 w-full items-center justify-between gap-2 rounded-input border bg-bg px-3.5 text-left text-sm transition-colors duration-150 focus:outline-none disabled:bg-surface disabled:text-ink-muted disabled:cursor-not-allowed cursor-pointer",
            open
              ? "border-brand"
              : error
                ? "border-brand"
                : "border-border-strong hover:border-ink-muted",
            className
          )}
        >
          <span
            className={cn(
              "min-w-0 truncate",
              selectedOption && selectedOption.value === "" && !label
                ? "text-ink-secondary"
                : "text-ink"
            )}
          >
            {selectedOption?.label ?? "Select option"}
          </span>
          <FiChevronDown
            aria-hidden="true"
            className={cn(
              "h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150",
              open ? "rotate-180 text-brand" : ""
            )}
          />
        </button>

        {open && menuRect && canPortal
          ? createPortal(
              <div
                ref={menuRef}
                id={listboxId}
                role="listbox"
                style={{
                  position: "fixed",
                  top: menuRect.top,
                  bottom: menuRect.bottom,
                  left: menuRect.left,
                  width: menuRect.width,
                  maxHeight: menuRect.maxHeight,
                  zIndex: 80,
                }}
                className="custom-scrollbar overflow-y-auto overscroll-contain rounded-card border border-border bg-bg p-1.5 shadow-menu"
              >
                <div className="space-y-0.5">
                  {options.map((opt, idx) => {
                    const isSelected = opt.value === currentValue;
                    const isHighlighted = idx === activeIndex;
                    return (
                      <button
                        key={`${opt.value}-${idx}`}
                        type="button"
                        role="option"
                        disabled={opt.disabled}
                        aria-selected={isSelected}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => selectOption(opt)}
                        className={cn(
                          "flex w-full items-center justify-between gap-2.5 rounded-btn px-3 py-2.5 text-left text-sm transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed",
                          isSelected
                            ? "bg-brand-soft/70 font-semibold text-brand"
                            : isHighlighted
                              ? "bg-surface text-ink"
                              : "text-ink-secondary hover:bg-surface hover:text-ink"
                        )}
                      >
                        <span className="min-w-0 truncate">{opt.label}</span>
                        {isSelected ? (
                          <FiCheck aria-hidden="true" className="h-4 w-4 shrink-0 text-brand" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>,
              document.body
            )
          : null}
      </div>

      {error ? (
        <p className="text-xs text-brand">{error}</p>
      ) : hint ? (
        <p className="text-[11px] leading-snug text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
}
