import React from "react";
import Link from "next/link";
import Image from "next/image";
import { FiArrowRight, FiClock } from "react-icons/fi";
import { Badge } from "@/components/ui/Badge";
import { SectionHeading } from "@/components/ui/SectionHeading";

const GUIDES = [
  {
    id: "guide-brakes",
    category: "Braking",
    readTime: "4 min read",
    title: "When to Replace Drilled Rotors & Ceramic Pads Together",
    excerpt:
      "Learn how rotor lip wear, vibration under braking, and pad thickness determine whether a paired axle swap saves workshop labor.",
    image: "/images/part-brakes.jpg",
    href: "/categories/brakes",
    linkLabel: "Explore Braking Parts",
  },
  {
    id: "guide-oil",
    category: "Oil & Filters",
    readTime: "3 min read",
    title: "Choosing 5W-30 vs 0W-20 Synthetic Oil for Turbo Engines",
    excerpt:
      "Key ACEA and API specification checks to protect particulate filters, timing chains, and cold-start bearing clearance.",
    image: "/images/part-oil.jpg",
    href: "/categories/oils-fluids",
    linkLabel: "Shop Oils & Fluids",
  },
  {
    id: "guide-lighting",
    category: "Lighting",
    readTime: "5 min read",
    title: "Upgrade Checklist for Road-Legal LED Headlight Units",
    excerpt:
      "Beam cutoff alignment, IP67 sealing verification, and CAN-Bus harness compatibility explained before installation.",
    image: "/images/part-headlight-installed.jpg",
    href: "/categories/lighting",
    linkLabel: "Shop Lighting Upgrades",
  },
];

export function GarageTipsSection() {
  return (
    <section className="site-container section-spacing">
      <SectionHeading
        title="Garage Guides & Maintenance Tips"
        actionLabel="Visit Support Center"
        actionHref="/support"
      />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {GUIDES.map((guide) => (
          <article
            key={guide.id}
            className="flex flex-col overflow-hidden rounded-panel border border-border bg-bg"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface">
              <Image
                src={guide.image}
                alt={guide.title}
                fill
                sizes="(max-width: 768px) 100vw, 420px"
                className="object-cover"
              />
            </div>

            <div className="flex flex-1 flex-col p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Badge tone="neutral">{guide.category}</Badge>
                <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
                  <FiClock aria-hidden="true" className="h-3 w-3" />
                  <span>{guide.readTime}</span>
                </span>
              </div>

              <h3 className="text-base font-bold text-ink leading-snug">
                {guide.title}
              </h3>

              <p className="flex-1 text-xs text-ink-secondary leading-relaxed">
                {guide.excerpt}
              </p>

              <Link
                href={guide.href}
                className="inline-flex items-center gap-1.5 pt-2 text-xs font-semibold text-brand hover:underline"
              >
                <span>{guide.linkLabel}</span>
                <FiArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
