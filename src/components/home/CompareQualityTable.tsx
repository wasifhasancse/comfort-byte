import React from "react";
import { FiCheck, FiMinus } from "react-icons/fi";
import { SectionHeading } from "@/components/ui/SectionHeading";

const ROWS = [
  {
    feature: "OEM Cross-Reference Lookup",
    ours: "Verified before dispatch",
    other: "Buyer guesses fitment",
    oursGood: true,
  },
  {
    feature: "Manufacturer Warranty",
    ours: "2 to 3 years included",
    other: "Limited or none",
    oursGood: true,
  },
  {
    feature: "Dispatch Speed",
    ours: "Same day before 14:00 GMT",
    other: "3–7 days handling",
    oursGood: true,
  },
  {
    feature: "Returns Window",
    ours: "30 days hassle-free",
    other: "Restocking fees",
    oursGood: true,
  },
  {
    feature: "Technical Support Desk",
    ours: "Dedicated Manchester specialists",
    other: "Automated forms only",
    oursGood: true,
  },
];

export function CompareQualityTable() {
  return (
    <section className="site-container section-spacing">
      <SectionHeading
        title="Why Drivers Choose AI Automotive"
        actionLabel="Read Our Standards"
        actionHref="/about"
      />

      <div className="overflow-hidden rounded-panel border border-border bg-bg">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface text-xs uppercase tracking-wide text-ink-muted">
                <th className="px-5 py-3.5 font-semibold">Service Standard</th>
                <th className="px-5 py-3.5 font-bold text-brand">AI Automotive</th>
                <th className="px-5 py-3.5 font-semibold">Generic Marketplaces</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {ROWS.map((row) => (
                <tr key={row.feature}>
                  <td className="px-5 py-3.5 font-semibold text-ink">
                    {row.feature}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-2 font-medium text-ink">
                      <FiCheck aria-hidden="true" className="h-4 w-4 text-success shrink-0" />
                      <span>{row.ours}</span>
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-2 text-ink-muted">
                      <FiMinus aria-hidden="true" className="h-4 w-4 shrink-0" />
                      <span>{row.other}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
