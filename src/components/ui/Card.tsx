import React from "react";
import { cn } from "@/lib/format";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: "none" | "sm" | "md" | "lg";
  surface?: "white" | "surface" | "dark";
}

const PADDING_CLASSES = {
  none: "",
  sm: "p-3.5",
  md: "p-5",
  lg: "p-6 md:p-7",
};

const SURFACE_CLASSES = {
  white: "bg-bg border-border text-ink",
  surface: "bg-surface border-border text-ink",
  dark: "bg-surface-dark border-surface-dark text-ink-inverse",
};

export function Card({
  padding = "md",
  surface = "white",
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-card border",
        SURFACE_CLASSES[surface],
        PADDING_CLASSES[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
