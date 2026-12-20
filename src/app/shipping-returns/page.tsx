import React from "react";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Shipping & Returns",
  description: "Delivery options, free shipping threshold, and 30-day return policy.",
};

export default function ShippingReturnsPage() {
  return (
    <div className="site-container pb-14 space-y-6 max-w-4xl">
      <Breadcrumb items={[{ label: "Shipping & Returns" }]} />
      <h1 className="page-title font-extrabold text-ink">Shipping &amp; Returns</h1>

      <Card padding="lg" className="space-y-6 text-sm text-ink-secondary leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-ink">Shipping Options</h2>
          <p>
            Orders placed before 14:00 GMT Monday through Friday are packed and dispatched the same business day from our Manchester warehouse.
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Standard Delivery (2–4 business days): Free on orders over £50, otherwise £6.99.</li>
            <li>Express Delivery (1–2 business days): £14.99 flat rate.</li>
            <li>Heavy pallet freight (such as complete engine assemblies) is scheduled with our logistics partner.</li>
          </ul>
        </section>

        <section className="space-y-2 border-t border-border pt-5">
          <h2 className="text-lg font-bold text-ink">30-Day Return Policy</h2>
          <p>
            Unused parts in original unopened manufacturer packaging may be returned within 30 days of delivery for a full refund or exchange. Electrical modules that have been installed or fitted to a vehicle cannot be returned unless faulty.
          </p>
        </section>

        <section className="space-y-2 border-t border-border pt-5">
          <h2 className="text-lg font-bold text-ink">Warranty Claims</h2>
          <p>
            Standard mechanical, braking, and lighting items carry a 2-year warranty. AGM starter batteries include a 3-year coverage period. Contact support with your order number and photos of any defect to initiate a replacement.
          </p>
        </section>
      </Card>
    </div>
  );
}
