import React from "react";
import type { Metadata } from "next";
import { FiClock, FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import { STORE_INFO } from "@/lib/catalog";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Card } from "@/components/ui/Card";
import { ContactForm } from "@/components/support/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Reach the AI Automotive parts specialists in Manchester for fitment help or order questions.",
};

export default function ContactPage() {
  return (
    <div className="site-container pb-14 space-y-8">
      <Breadcrumb items={[{ label: "Contact" }]} />

      <div className="border-b border-border pb-5">
        <h1 className="page-title font-extrabold text-ink">Contact AI Automotive</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Ask about part compatibility, OEM cross-references, bulk workshop pricing, or an active order.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-4">
          <Card surface="surface" padding="lg" className="space-y-5">
            <h2 className="text-base font-bold text-ink">Store &amp; Dispatch Details</h2>
            <div className="space-y-4 text-sm text-ink-secondary">
              <div className="flex items-start gap-3">
                <FiMapPin aria-hidden="true" className="h-5 w-5 text-brand shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-ink">Address</p>
                  <p>{STORE_INFO.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FiPhone aria-hidden="true" className="h-5 w-5 text-brand shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-ink">Phone</p>
                  <p>{STORE_INFO.phone}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FiMail aria-hidden="true" className="h-5 w-5 text-brand shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-ink">Email</p>
                  <p>{STORE_INFO.email}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FiClock aria-hidden="true" className="h-5 w-5 text-brand shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-ink">Operating Hours</p>
                  <p>{STORE_INFO.hours}</p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-8">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
