import React from "react";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How AI Automotive collects and safeguards customer information.",
};

export default function PrivacyPage() {
  return (
    <div className="site-container pb-14 space-y-6 max-w-4xl">
      <Breadcrumb items={[{ label: "Privacy Policy" }]} />
      <h1 className="page-title font-extrabold text-ink">Privacy Policy</h1>
      <Card padding="lg" className="space-y-5 text-sm text-ink-secondary leading-relaxed">
        <p>
          AI Automotive uses your contact and shipping information solely to fulfill orders, verify part fitment, provide warranty support, and send optional product updates when requested.
        </p>
        <section className="space-y-1.5">
          <h2 className="text-base font-bold text-ink">Data Stored Locally</h2>
          <p>
            Shopping cart contents, wishlist selections, and saved garage vehicle preferences are stored in your browser so you can resume browsing without signing in.
          </p>
        </section>
        <section className="space-y-1.5">
          <h2 className="text-base font-bold text-ink">Account &amp; Order Records</h2>
          <p>
            Passwords are hashed using salted scrypt cryptography and sessions use HTTP-only signed cookies. You may request account or inquiry deletion anytime via support@aiautomotive.example.
          </p>
        </section>
      </Card>
    </div>
  );
}
