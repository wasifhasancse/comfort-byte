import React from "react";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms and conditions governing purchases on AI Automotive.",
};

export default function TermsPage() {
  return (
    <div className="site-container pb-14 space-y-6 max-w-4xl">
      <Breadcrumb items={[{ label: "Terms of Service" }]} />
      <h1 className="page-title font-extrabold text-ink">Terms of Service</h1>
      <Card padding="lg" className="space-y-5 text-sm text-ink-secondary leading-relaxed">
        <p>
          By placing an order through AI Automotive, you agree to the pricing, shipping, warranty, and return conditions outlined on this storefront.
        </p>
        <section className="space-y-1.5">
          <h2 className="text-base font-bold text-ink">Fitment Verification</h2>
          <p>
            Always verify the OEM part number against your vehicle documentation prior to installation. Our support team can confirm compatibility before dispatch.
          </p>
        </section>
        <section className="space-y-1.5">
          <h2 className="text-base font-bold text-ink">Pricing &amp; Availability</h2>
          <p>
            All listed prices include applicable VAT and are validated server-side during cart review and order submission. Promo codes cannot be combined unless explicitly stated.
          </p>
        </section>
      </Card>
    </div>
  );
}
