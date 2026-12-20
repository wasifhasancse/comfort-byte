import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { FiArrowRight } from "react-icons/fi";
import { listBrands } from "@/lib/db-repo";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { BrandsGridSkeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Brands",
  description: "Explore OEM and aftermarket partner brands stocked by AI Automotive.",
};

async function LiveBrandsGrid() {
  await connection();
  const brands = await listBrands();

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {brands.map((brand) => (
        <Link
          key={brand.slug}
          href={`/brands/${brand.slug}`}
          className="group flex flex-col rounded-card border border-border bg-bg p-5 transition-colors hover:border-brand space-y-3"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold text-ink group-hover:text-brand transition-colors">
                {brand.name}
              </h2>
              <p className="text-xs text-ink-muted">
                {brand.country} · Est. {brand.founded}
              </p>
            </div>
            <Badge tone="neutral">{brand.productCount ?? 0}</Badge>
          </div>
          <p className="text-xs font-semibold text-ink">{brand.specialty}</p>
          <p className="text-xs text-ink-secondary leading-relaxed flex-1">
            {brand.description}
          </p>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand">
            <span>View Parts</span>
            <FiArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
          </span>
        </Link>
      ))}
    </div>
  );
}

export default function BrandsPage() {
  return (
    <div className="site-container pb-12 space-y-6">
      <Breadcrumb items={[{ label: "Brands" }]} />
      <div className="border-b border-border pb-5">
        <h1 className="page-title font-extrabold text-ink">Partner Brands</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Verified manufacturers supplying braking, filtration, lighting, suspension, and ignition hardware.
        </p>
      </div>
      <Suspense fallback={<BrandsGridSkeleton />}>
        <LiveBrandsGrid />
      </Suspense>
    </div>
  );
}
