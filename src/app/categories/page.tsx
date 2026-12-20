import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { FiArrowRight } from "react-icons/fi";
import { listCategories } from "@/lib/db-repo";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { CategoriesPageSkeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Categories",
  description: "Explore all automotive part categories available at AI Automotive.",
};

async function LiveCategoriesGrid() {
  await connection();
  const categories = await listCategories();

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => {
        const count = category.productCount ?? 0;
        return (
          <Link
            key={category.slug}
            href={`/categories/${category.slug}`}
            className="group flex flex-col overflow-hidden rounded-card border border-border bg-bg transition-colors hover:border-brand"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface">
              <Image
                src={category.image}
                alt={category.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                className="object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-ink group-hover:text-brand transition-colors">
                  {category.name}
                </h2>
                <Badge tone="neutral">
                  {count} {count === 1 ? "part" : "parts"}
                </Badge>
              </div>
              <p className="text-xs text-ink-secondary leading-relaxed flex-1">
                {category.description}
              </p>
              <span className="inline-flex items-center gap-1.5 pt-2 text-xs font-semibold text-brand">
                <span>Browse {category.name}</span>
                <FiArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <div className="site-container pb-12 space-y-6">
      <Breadcrumb items={[{ label: "Categories" }]} />
      <div className="border-b border-border pb-5">
        <h1 className="page-title font-extrabold text-ink">Shop by Category</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Select a system category to browse direct-fit components and specifications.
        </p>
      </div>
      <Suspense fallback={<CategoriesPageSkeleton />}>
        <LiveCategoriesGrid />
      </Suspense>
    </div>
  );
}
