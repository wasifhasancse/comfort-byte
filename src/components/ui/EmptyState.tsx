import React from "react";
import { FiInbox } from "react-icons/fi";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/format";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  compact?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
  compact = false,
  className,
  children,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-panel border border-border bg-surface text-center",
        compact ? "px-5 py-8" : "px-6 py-14",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex items-center justify-center rounded-full border border-border bg-bg text-ink-muted",
          compact ? "h-11 w-11" : "h-14 w-14"
        )}
      >
        {icon ?? <FiInbox className={compact ? "h-5 w-5" : "h-6 w-6"} />}
      </span>

      <h2
        className={cn(
          "mt-4 font-bold text-ink",
          compact ? "text-base" : "text-lg"
        )}
      >
        {title}
      </h2>

      <p
        className={cn(
          "mx-auto mt-1.5 max-w-md text-ink-secondary leading-relaxed",
          compact ? "text-xs" : "text-sm"
        )}
      >
        {description}
      </p>

      {actionLabel && actionHref ? (
        <div className="mt-5">
          <ButtonLink
            href={actionHref}
            variant="primary"
            size={compact ? "sm" : "md"}
            pill
          >
            {actionLabel}
          </ButtonLink>
        </div>
      ) : null}

      {children ? <div className="mt-5">{children}</div> : null}
    </div>
  );
}
