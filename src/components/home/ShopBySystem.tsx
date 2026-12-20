"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FiArrowRight } from "react-icons/fi";
import type { Product } from "@/types";
import { cn, formatCurrency } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";

interface SystemTab {
  id: string;
  label: string;
  categorySlugs: string[];
  title: string;
  description: string;
  image: string;
  href: string;
}

const SYSTEM_TABS: SystemTab[] = [
  {
    id: "braking",
    label: "Braking System",
    categorySlugs: ["brakes"],
    title: "Stopping Confidence in Every Season",
    description:
      "High-carbon cross-drilled rotors matched with low-dust ceramic brake pads for quiet city stops and fade-resistant highway braking.",
    image: "/images/part-brakes.jpg",
    href: "/categories/brakes",
  },
  {
    id: "lighting",
    label: "Lighting & Optics",
    categorySlugs: ["lighting", "accessories"],
    title: "Sharper Nighttime Visibility",
    description:
      "Road-legal LED projector headlights, smoked rear tail lamps, and wide-cutoff fog lights built with weatherproof IP67 housings.",
    image: "/images/part-headlight-installed.jpg",
    href: "/categories/lighting",
  },
  {
    id: "filtration",
    label: "Engine & Filtration",
    categorySlugs: ["filters", "oils-fluids", "engine-parts"],
    title: "Clean Airflow & Low-Friction Oil",
    description:
      "Synthetic 5W-30 motor oil, fine-micron oil cartridges, and pleated intake air filters engineered to protect modern turbocharged blocks.",
    image: "/images/part-filters.jpg",
    href: "/categories/filters",
  },
  {
    id: "chassis",
    label: "Suspension & Drive",
    categorySlugs: ["suspension", "belts-drive", "ignition", "batteries"],
    title: "Balanced Handling & Cold Starts",
    description:
      "Height-adjustable monotube coilovers, ribbed serpentine belt kits, iridium spark plugs, and sealed AGM start-stop batteries.",
    image: "/images/part-suspension.jpg",
    href: "/categories/suspension",
  },
];

export function ShopBySystem({ products }: { products: Product[] }) {
  const [activeId, setActiveId] = useState(SYSTEM_TABS[0].id);
  const activeTab = SYSTEM_TABS.find((t) => t.id === activeId) ?? SYSTEM_TABS[0];

  const matchingProducts = useMemo(
    () =>
      products
        .filter((p) => activeTab.categorySlugs.includes(p.categorySlug))
        .slice(0, 4),
    [products, activeTab]
  );

  return (
    <section className="site-container section-spacing">
      <SectionHeading
        title="Explore by Vehicle System"
        actionLabel="Shop All Systems"
        actionHref="/shop"
      />

      <div className="overflow-hidden rounded-panel border border-border bg-bg">
        {/* Clean Segmented Pill Tab Bar */}
        <div
          role="tablist"
          aria-label="Vehicle systems"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-border bg-surface p-2.5 sm:px-5 sm:py-3"
        >
          {SYSTEM_TABS.map((tab) => {
            const active = tab.id === activeTab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveId(tab.id)}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer",
                  active
                    ? "border-brand bg-brand text-on-brand"
                    : "border-transparent bg-transparent text-ink-secondary hover:border-border hover:bg-bg hover:text-ink"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Panel Body */}
        <div
          role="tabpanel"
          className="grid grid-cols-1 gap-6 p-5 sm:p-6 lg:grid-cols-12 items-start"
        >
          <div className="lg:col-span-5 space-y-4">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-card border border-border bg-surface">
              <Image
                src={activeTab.image}
                alt={activeTab.title}
                fill
                sizes="(max-width: 1024px) 100vw, 480px"
                className="object-cover"
              />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-extrabold text-ink">{activeTab.title}</h3>
              <p className="text-sm text-ink-secondary leading-relaxed">
                {activeTab.description}
              </p>
              <div className="pt-1">
                <ButtonLink href={activeTab.href} variant="outline" size="sm" pill>
                  <span>Browse {activeTab.label}</span>
                  <FiArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </ButtonLink>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Matching Components
              </p>
              <Badge tone="neutral">
                {matchingProducts.length} shown
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {matchingProducts.map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  className="group flex items-center gap-3.5 rounded-card border border-border bg-surface/50 p-3 transition-colors hover:border-brand hover:bg-bg"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-btn border border-border bg-surface">
                    <Image
                      src={product.images[0] ?? "/images/part-brakes.jpg"}
                      alt={product.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="truncate text-sm font-bold text-ink group-hover:text-brand transition-colors">
                      {product.name}
                    </p>
                    <p className="text-[11px] text-ink-muted truncate">
                      {product.brandName} · OEM {product.oemNumber}
                    </p>
                    <div className="flex items-center gap-2 pt-0.5">
                      <span className="text-sm font-extrabold text-brand">
                        {formatCurrency(product.price)}
                      </span>
                      {product.stock > 0 ? (
                        <Badge tone="success">In Stock</Badge>
                      ) : (
                        <Badge tone="brand">Out</Badge>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {matchingProducts.length < 4 ? (
              <div className="flex flex-col gap-3 rounded-card border border-dashed border-border-strong bg-surface/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-bold text-ink">
                    Need help finding exact fitment for {activeTab.label.toLowerCase()}?
                  </p>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Filter by your vehicle make, model, and year or search by factory OEM number.
                  </p>
                </div>
                <ButtonLink href={activeTab.href} variant="secondary" size="sm" pill>
                  <span>View Category</span>
                  <FiArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </ButtonLink>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
