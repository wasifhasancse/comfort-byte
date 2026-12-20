"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/format";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "dark";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-brand text-on-brand border border-brand hover:bg-brand-hover hover:border-brand-hover",
  secondary:
    "bg-surface text-ink border border-border hover:bg-surface-alt hover:border-border-strong",
  outline:
    "bg-bg text-ink border border-border-strong hover:bg-surface hover:border-ink",
  ghost:
    "bg-transparent text-ink border border-transparent hover:bg-surface",
  dark:
    "bg-surface-dark text-ink-inverse border border-surface-dark hover:bg-surface-dark-alt",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-xs gap-1.5",
  md: "h-10.5 px-5 text-sm gap-2",
  lg: "h-12 px-6 text-sm gap-2",
};

interface SharedProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  pill?: boolean;
  fullWidth?: boolean;
  className?: string;
  children: React.ReactNode;
}

export interface ButtonProps
  extends SharedProps,
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof SharedProps> {}

export function Button({
  variant = "primary",
  size = "md",
  pill = false,
  fullWidth = false,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
        pill ? "rounded-full" : "rounded-btn",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth && "w-full",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export interface ButtonLinkProps extends SharedProps {
  href: string;
  onClick?: () => void;
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  pill = false,
  fullWidth = false,
  className,
  children,
  onClick,
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "inline-flex items-center justify-center font-semibold whitespace-nowrap transition-colors duration-150",
        pill ? "rounded-full" : "rounded-btn",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth && "w-full",
        className
      )}
    >
      {children}
    </Link>
  );
}
