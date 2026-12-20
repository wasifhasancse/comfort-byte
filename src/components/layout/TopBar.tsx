import React from "react";
import { FiMapPin, FiPhone, FiRefreshCw, FiShield, FiTruck } from "react-icons/fi";
import { STORE_INFO } from "@/lib/catalog";

export function TopBar() {
  return (
    <div className="hidden md:block border-b border-border bg-surface text-xs text-ink-secondary no-print">
      <div className="site-container flex h-9 items-center justify-between gap-4">
        <div className="flex items-center gap-5">
          <span className="inline-flex items-center gap-1.5">
            <FiTruck aria-hidden="true" className="h-3.5 w-3.5 text-brand" />
            <span>Free Shipping on Orders Over £50</span>
          </span>
          <span className="h-3.5 w-px bg-border-strong" aria-hidden="true" />
          <span className="inline-flex items-center gap-1.5">
            <FiShield aria-hidden="true" className="h-3.5 w-3.5 text-brand" />
            <span>100% Genuine Parts</span>
          </span>
          <span className="h-3.5 w-px bg-border-strong" aria-hidden="true" />
          <span className="inline-flex items-center gap-1.5">
            <FiRefreshCw aria-hidden="true" className="h-3.5 w-3.5 text-brand" />
            <span>Easy Returns</span>
          </span>
        </div>

        <div className="flex items-center gap-5">
          <a
            href={`tel:${STORE_INFO.phone.replace(/\s+/g, "")}`}
            className="inline-flex items-center gap-1.5 hover:text-ink transition-colors"
          >
            <FiPhone aria-hidden="true" className="h-3.5 w-3.5 text-brand" />
            <span>Need Help?</span>
            <span className="font-semibold text-ink">{STORE_INFO.phone}</span>
          </a>
          <span className="h-3.5 w-px bg-border-strong" aria-hidden="true" />
          <span className="inline-flex items-center gap-1.5">
            <FiMapPin aria-hidden="true" className="h-3.5 w-3.5 text-brand" />
            <span>{STORE_INFO.city}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
