import React from "react";
import {
  FiCreditCard,
  FiHeadphones,
  FiRefreshCw,
  FiShield,
  FiTruck,
} from "react-icons/fi";

const ITEMS = [
  { icon: FiTruck, title: "Fast Delivery", subtitle: "Across the Country" },
  { icon: FiShield, title: "Genuine Quality", subtitle: "100% Certified Parts" },
  { icon: FiHeadphones, title: "24/7 Support", subtitle: "Expert Assistance" },
  { icon: FiRefreshCw, title: "Easy Returns", subtitle: "Hassle-Free 30 Days" },
  { icon: FiCreditCard, title: "Secure Payment", subtitle: "Multiple Options" },
];

export function TrustStrip() {
  return (
    <section className="site-container section-spacing-sm">
      <div className="grid grid-cols-1 divide-y divide-border rounded-card border border-border bg-bg sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex items-center gap-3.5 px-5 py-4">
              <Icon aria-hidden="true" className="h-6 w-6 text-ink shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-ink truncate">{item.title}</p>
                <p className="text-xs text-ink-muted truncate">{item.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
