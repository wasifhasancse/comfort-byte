import React from "react";
import { FiCheckSquare, FiPackage, FiSearch, FiShield } from "react-icons/fi";
import { SectionHeading } from "@/components/ui/SectionHeading";

const STEPS = [
  {
    number: "01",
    icon: FiSearch,
    title: "Match Your Vehicle",
    description:
      "Select Make, Model, and Year or search by factory OEM reference to filter exact-fit parts.",
  },
  {
    number: "02",
    icon: FiCheckSquare,
    title: "Verify Specs & Stock",
    description:
      "Check dimensions, compatibility notes, warranty coverage, and live inventory before adding to cart.",
  },
  {
    number: "03",
    icon: FiPackage,
    title: "Same-Day Dispatch",
    description:
      "Orders placed before 14:00 GMT leave our Manchester hub the same business day with parcel tracking.",
  },
  {
    number: "04",
    icon: FiShield,
    title: "Warranty & Easy Returns",
    description:
      "Covered by 2-to-3-year manufacturer warranty plus a 30-day return window for unused parts.",
  },
];

export function HowItWorksSteps() {
  return (
    <section className="site-container section-spacing">
      <SectionHeading
        title="How Ordering Works"
        actionLabel="Learn More"
        actionHref="/about#how-it-works"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.number}
              className="relative flex flex-col rounded-panel border border-border bg-surface p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-btn border border-border bg-bg text-brand">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <span className="font-mono text-2xl font-extrabold text-border-strong">
                  {step.number}
                </span>
              </div>
              <h3 className="mt-5 text-base font-bold text-ink">{step.title}</h3>
              <p className="mt-2 text-xs text-ink-secondary leading-relaxed">
                {step.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
