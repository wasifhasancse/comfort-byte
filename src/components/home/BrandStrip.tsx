import React from "react";
import Link from "next/link";
import type { Brand } from "@/types";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function BrandStrip({ brands }: { brands: Brand[] }) {
  return (
    <section className="site-container section-spacing">
      <SectionHeading
        title="Trusted Brands"
        actionLabel="View All Brands"
        actionHref="/brands"
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {brands.slice(0, 8).map((brand) => (
          <Link
            key={brand.slug}
            href={`/brands/${brand.slug}`}
            className="flex h-20 flex-col items-center justify-center rounded-card border border-border bg-bg px-3 text-center transition-colors hover:border-brand"
          >
            <span className="text-sm font-extrabold tracking-tight text-ink">
              {brand.name}
            </span>
            <span className="mt-0.5 text-[10px] text-ink-muted">{brand.country}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
