"use client";

import React from "react";
import Link from "next/link";
import { FiHome, FiPackage, FiStar, FiUser } from "react-icons/fi";
import { cn } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";

export type AccountTabKey = "overview" | "profile" | "orders" | "reviews";

interface AccountTabsProps {
  active: AccountTabKey;
  pendingReviewsCount?: number;
}

const ITEMS: Array<{
  key: AccountTabKey;
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}> = [
  { key: "overview", href: "/account", label: "Overview", icon: FiHome },
  { key: "profile", href: "/account/profile", label: "Profile & Address", icon: FiUser },
  { key: "orders", href: "/account/orders", label: "Order History", icon: FiPackage },
  { key: "reviews", href: "/account/reviews", label: "My Reviews", icon: FiStar },
];

export function AccountTabs({ active, pendingReviewsCount = 0 }: AccountTabsProps) {
  return (
    <nav
      aria-label="Account sections"
      className="flex w-full items-center gap-1 overflow-x-auto rounded-card border border-border bg-surface/70 p-1.5 no-scrollbar"
    >
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = item.key === active;
        return (
          <Link
            key={item.key}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "inline-flex shrink-0 items-center gap-2 rounded-btn border px-3.5 py-2 text-xs whitespace-nowrap transition-colors",
              isActive
                ? "border-border bg-bg font-bold text-ink"
                : "border-transparent font-medium text-ink-secondary hover:bg-bg/60 hover:text-ink"
            )}
          >
            <Icon
              aria-hidden={true}
              className={cn("h-3.5 w-3.5", isActive ? "text-brand" : "text-ink-muted")}
            />
            <span>{item.label}</span>
            {item.key === "reviews" && pendingReviewsCount > 0 ? (
              <Badge tone="warning">{pendingReviewsCount}</Badge>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
