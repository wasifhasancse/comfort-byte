import React from "react";
import { cn } from "@/lib/format";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-card bg-surface-alt", className)}
    />
  );
}

export function ProductCardSkeleton({ compact = false }: { compact?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col overflow-hidden rounded-card border border-border bg-bg"
    >
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className={cn("flex flex-1 flex-col gap-2.5", compact ? "p-3" : "p-4")}>
        <Skeleton className="h-4 w-4/5 rounded-btn" />
        {!compact ? <Skeleton className="h-3.5 w-24 rounded-btn" /> : null}
        <Skeleton className="mt-1 h-5 w-20 rounded-btn" />
        {!compact ? <Skeleton className="mt-2 h-9 w-full rounded-full" /> : null}
      </div>
    </div>
  );
}

export function ProductGridSkeleton({
  count = 6,
  cols = "grid-cols-2 gap-4 md:grid-cols-3",
}: {
  count?: number;
  cols?: string;
}) {
  return (
    <div className={cn("grid", cols)} aria-label="Loading products">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function CategoryGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6" aria-label="Loading categories">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-card border border-border bg-bg"
        >
          <Skeleton className="aspect-square w-full rounded-none" />
          <div className="border-t border-border p-3">
            <Skeleton className="h-4 w-2/3 rounded-btn" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CategoriesPageSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading categories">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-card border border-border bg-bg"
        >
          <Skeleton className="aspect-[16/10] w-full rounded-none" />
          <div className="space-y-2.5 p-5">
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-5 w-1/2 rounded-btn" />
              <Skeleton className="h-5 w-14 rounded-full" />
            </div>
            <Skeleton className="h-3.5 w-full rounded-btn" />
            <Skeleton className="h-3.5 w-3/4 rounded-btn" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function BrandsGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-label="Loading brands">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="space-y-3 rounded-card border border-border bg-bg p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1.5 flex-1">
              <Skeleton className="h-6 w-2/3 rounded-btn" />
              <Skeleton className="h-3 w-1/2 rounded-btn" />
            </div>
            <Skeleton className="h-5 w-8 rounded-full" />
          </div>
          <Skeleton className="h-3.5 w-3/4 rounded-btn" />
          <Skeleton className="h-3.5 w-full rounded-btn" />
          <Skeleton className="h-3.5 w-2/5 rounded-btn" />
        </div>
      ))}
    </div>
  );
}

export function CatalogLayoutSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading catalog">
      <div className="flex flex-col gap-4 border-b border-border pb-5 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2 flex-1">
          <Skeleton className="h-9 w-56 rounded-btn" />
          <Skeleton className="h-4 w-80 max-w-full rounded-btn" />
        </div>
        <div className="flex items-center gap-3">
          <Skeleton className="h-4 w-20 rounded-btn" />
          <Skeleton className="h-10 w-44 rounded-input" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        <div className="hidden lg:block lg:col-span-3">
          <div className="space-y-4 rounded-card border border-border bg-bg p-5">
            <Skeleton className="h-5 w-20 rounded-btn" />
            <Skeleton className="h-10 w-full rounded-input" />
            <Skeleton className="h-10 w-full rounded-input" />
            <Skeleton className="h-10 w-full rounded-input" />
            <div className="space-y-2 pt-2">
              <Skeleton className="h-4 w-3/4 rounded-btn" />
              <Skeleton className="h-4 w-2/3 rounded-btn" />
              <Skeleton className="h-4 w-4/5 rounded-btn" />
            </div>
          </div>
        </div>
        <div className="lg:col-span-9">
          <ProductGridSkeleton count={6} />
        </div>
      </div>
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="site-container py-6 space-y-10" aria-label="Loading product">
      <Skeleton className="h-4 w-64 rounded-btn" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6 flex flex-col-reverse gap-3 sm:flex-row sm:gap-4">
          <div className="flex sm:flex-col gap-2.5">
            <Skeleton className="h-16 w-16 sm:h-20 sm:w-20 rounded-btn" />
            <Skeleton className="h-16 w-16 sm:h-20 sm:w-20 rounded-btn" />
            <Skeleton className="h-16 w-16 sm:h-20 sm:w-20 rounded-btn" />
          </div>
          <Skeleton className="flex-1 aspect-[4/3] rounded-panel" />
        </div>
        <div className="lg:col-span-6 space-y-4">
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-9 w-3/4 rounded-btn" />
          <Skeleton className="h-5 w-1/2 rounded-btn" />
          <Skeleton className="h-9 w-36 rounded-btn" />
          <Skeleton className="h-16 w-full rounded-btn" />
          <div className="grid grid-cols-2 gap-3 pt-2">
            <Skeleton className="h-12 w-full rounded-full" />
            <Skeleton className="h-12 w-full rounded-full" />
          </div>
          <Skeleton className="h-16 w-full rounded-card" />
        </div>
      </div>
    </div>
  );
}

export function HomeSectionsSkeleton() {
  return (
    <div className="site-container section-spacing space-y-12" aria-label="Loading storefront">
      <div className="space-y-4">
        <Skeleton className="h-7 w-48 rounded-btn" />
        <CategoryGridSkeleton count={6} />
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Skeleton className="h-72 lg:col-span-7 rounded-panel" />
        <Skeleton className="h-72 lg:col-span-5 rounded-panel" />
      </div>
      <div className="space-y-4">
        <Skeleton className="h-7 w-52 rounded-btn" />
        <ProductGridSkeleton count={5} cols="grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="divide-y divide-border" aria-label="Loading table">
      <div className="grid gap-4 bg-surface px-4 py-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {Array.from({ length: cols }).map((_, idx) => (
          <Skeleton key={idx} className="h-3.5 w-2/3 rounded-btn" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div
          key={rIdx}
          className="grid items-center gap-4 px-4 py-3.5"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: cols }).map((_, cIdx) => (
            <Skeleton key={cIdx} className={cn("h-4 rounded-btn", cIdx === 0 ? "w-4/5" : "w-1/2")} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function AdminOverviewSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading dashboard">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-56 rounded-btn" />
          <Skeleton className="h-4 w-72 rounded-btn" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-32 rounded-btn" />
          <Skeleton className="h-9 w-32 rounded-btn" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="space-y-2.5 rounded-card border border-border bg-bg p-5">
            <Skeleton className="h-3 w-24 rounded-btn" />
            <Skeleton className="h-8 w-28 rounded-btn" />
            <Skeleton className="h-3 w-36 rounded-btn" />
          </div>
        ))}
      </div>
      <div className="rounded-card border border-border bg-bg overflow-hidden">
        <TableSkeleton rows={5} cols={5} />
      </div>
    </div>
  );
}
