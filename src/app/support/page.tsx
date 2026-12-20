import React from "react";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { SupportCenter } from "@/components/support/SupportCenter";
import { STORE_INFO } from "@/lib/catalog";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Support & Order Tracking",
  description: "Track your order, read answers to common questions, and contact customer support.",
};

export default function SupportPage() {
  return (
    <div className="site-container pb-14 space-y-8">
      <Breadcrumb items={[{ label: "Support" }]} />

      <div className="border-b border-border pb-5">
        <h1 className="page-title font-extrabold text-ink">Support Center</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Track shipments, check warranty terms, or review common fitment and return questions.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card surface="surface">
          <p className="text-xs font-bold uppercase text-ink-muted">Phone Support</p>
          <p className="mt-1 text-base font-bold text-ink">{STORE_INFO.phone}</p>
          <p className="mt-0.5 text-xs text-ink-muted">{STORE_INFO.hours}</p>
        </Card>
        <Card surface="surface">
          <p className="text-xs font-bold uppercase text-ink-muted">Email Desk</p>
          <p className="mt-1 text-base font-bold text-ink">{STORE_INFO.email}</p>
          <p className="mt-0.5 text-xs text-ink-muted">Replies within 1 business day</p>
        </Card>
        <Card surface="surface">
          <p className="text-xs font-bold uppercase text-ink-muted">Distribution Hub</p>
          <p className="mt-1 text-base font-bold text-ink">{STORE_INFO.city}</p>
          <p className="mt-0.5 text-xs text-ink-muted">{STORE_INFO.address}</p>
        </Card>
      </div>

      <SupportCenter />
    </div>
  );
}
