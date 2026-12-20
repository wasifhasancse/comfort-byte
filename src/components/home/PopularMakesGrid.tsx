import React from "react";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { VEHICLE_FITMENT_OPTIONS } from "@/lib/catalog";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function PopularMakesGrid() {
  return (
    <section className="site-container section-spacing">
      <SectionHeading
        title="Shop by Vehicle Make"
        actionLabel="Select Model & Year"
        actionHref="/#fitment"
      />

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
        {VEHICLE_FITMENT_OPTIONS.map((item) => {
          const yearMin = Math.min(
            ...item.models.flatMap((m) => m.years)
          );
          const yearMax = Math.max(
            ...item.models.flatMap((m) => m.years)
          );
          return (
            <Link
              key={item.make}
              href={`/shop?make=${encodeURIComponent(item.make)}`}
              className="group flex flex-col justify-between rounded-card border border-border bg-bg p-4 transition-colors hover:border-brand"
            >
              <div>
                <p className="text-base font-extrabold text-ink group-hover:text-brand transition-colors">
                  {item.make}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  {item.models.length} models · {yearMin}–{yearMax}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs font-semibold text-ink-secondary group-hover:text-brand transition-colors">
                <span>View Parts</span>
                <FiArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
