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
      className="flex items-center gap-1 overflow-x-auto border-b border-border no-scrollbar"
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
              "inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-xs whitespace-nowrap transition-colors",
              isActive
                ? "border-brand font-bold text-brand"
                : "border-transparent font-semibold text-ink-secondary hover:text-ink"
            )}
          >
            <Icon aria-hidden={true} className="h-3.5 w-3.5" />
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
