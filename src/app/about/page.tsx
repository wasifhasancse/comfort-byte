import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { FiCheckCircle } from "react-icons/fi";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about AI Automotive quality standards, sourcing, and Manchester fulfillment hub.",
};

const STANDARDS = [
  "Direct partnerships with OE and certified aftermarket manufacturers",
  "Batch inspection and VIN/OEM cross-reference checks before dispatch",
  "Clear 2-year warranty on core mechanical, braking, and lighting assemblies",
  "Fast UK-wide delivery from our Manchester logistics warehouse",
];

export default function AboutPage() {
  return (
    <div className="site-container pb-14 space-y-10">
      <Breadcrumb items={[{ label: "About" }]} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
        <div className="lg:col-span-6 space-y-5">
          <h1 className="page-title font-extrabold text-ink">
            Precision Auto Parts Backed by Quality Verification
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
            AI Automotive supplies workshops and drivers with reliable replacement parts across braking, lighting, filtration, suspension, ignition, and synthetic engine fluids. Every SKU is indexed by OEM reference and verified vehicle fitment.
          </p>
          <ul className="space-y-2.5 text-sm text-ink">
            {STANDARDS.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <FiCheckCircle aria-hidden="true" className="h-4.5 w-4.5 text-brand shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3 pt-2">
            <ButtonLink href="/shop" pill>Browse Parts</ButtonLink>
            <ButtonLink href="/contact" variant="outline" pill>Contact Our Team</ButtonLink>
          </div>
        </div>

        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-panel border border-border bg-surface lg:col-span-6">
          <Image
            src="/images/hero-auto-parts.jpg"
            alt="AI Automotive parts lineup"
            fill
            sizes="(max-width: 1024px) 100vw, 620px"
            className="object-cover object-right"
          />
        </div>
      </div>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { value: "10+", label: "Core Part Categories" },
          { value: "8", label: "Partner Manufacturers" },
          { value: "2–4 Days", label: "Standard Delivery" },
          { value: "30 Days", label: "Easy Return Window" },
        ].map((stat) => (
          <Card key={stat.label} surface="surface" padding="lg" className="text-center">
            <p className="text-2xl md:text-3xl font-extrabold text-brand">{stat.value}</p>
            <p className="mt-1 text-xs font-medium text-ink-secondary">{stat.label}</p>
          </Card>
        ))}
      </section>

      <section id="how-it-works" className="space-y-5">
        <h2 className="section-title font-bold text-ink">How It Works</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card padding="lg" className="space-y-2">
            <p className="text-xs font-bold uppercase text-brand">Step 01</p>
            <h3 className="text-base font-bold text-ink">Match Your Vehicle</h3>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Use the Make, Model, and Year selector or search directly by factory OEM code to surface exact-fit components.
            </p>
          </Card>
          <Card padding="lg" className="space-y-2">
            <p className="text-xs font-bold uppercase text-brand">Step 02</p>
            <h3 className="text-base font-bold text-ink">Review Specs &amp; Warranty</h3>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Inspect technical dimensions, materials, compatibility tables, and verified owner reviews before ordering.
            </p>
          </Card>
          <Card padding="lg" className="space-y-2">
            <p className="text-xs font-bold uppercase text-brand">Step 03</p>
            <h3 className="text-base font-bold text-ink">Fast Tracked Dispatch</h3>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Orders over £50 qualify for free standard delivery. Track every parcel using your order reference number.
            </p>
          </Card>
        </div>
      </section>
    </div>
  );
}
