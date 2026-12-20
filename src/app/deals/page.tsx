import React, { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { FiTag } from "react-icons/fi";
import { listProducts, listPromoCodes } from "@/lib/db-repo";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductCard } from "@/components/product/ProductCard";
import { PromoCodeCard } from "@/components/product/PromoCodeCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductGridSkeleton, Skeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Deals & Promo Codes",
  description: "Save on auto parts with active promo codes and discounted components.",
};

async function LiveDealsContent() {
  await connection();
  const [discounted, promoCodes] = await Promise.all([
    listProducts({ deal: true, sort: "rating" }),
    listPromoCodes(true),
  ]);

  return (
    <>
      <section>
        <SectionHeading title="Active Promo Codes" showAccentLine />
        {promoCodes.length === 0 ? (
          <EmptyState
            compact
            icon={<FiTag className="h-5 w-5" />}
            title="No active promo codes"
            description="Check back soon for seasonal vouchers or browse discounted parts below."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {promoCodes.map((promo) => (
              <PromoCodeCard key={promo.code} promo={promo} />
            ))}
          </div>
        )}
      </section>

      <section>
        <SectionHeading
          title="Discounted Parts"
          actionLabel="View Full Catalog"
          actionHref="/shop"
        />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {discounted.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </>
  );
}

export default function DealsPage() {
  return (
    <div className="site-container pb-12 space-y-10">
      <Breadcrumb items={[{ label: "Deals" }]} />
      <div className="rounded-panel border border-surface-dark bg-surface-dark p-7 md:p-10 text-ink-inverse">
        <h1 className="page-title font-extrabold">Seasonal Auto Parts Deals</h1>
        <p className="mt-2 max-w-xl text-sm text-ink-inverse-muted leading-relaxed">
          Apply active voucher codes directly inside your shopping cart or checkout. Combine deals with free standard shipping on orders over £50.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="space-y-8">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Skeleton className="h-36" />
              <Skeleton className="h-36" />
              <Skeleton className="h-36" />
            </div>
            <ProductGridSkeleton count={4} cols="grid-cols-2 gap-4 md:grid-cols-4" />
          </div>
        }
      >
        <LiveDealsContent />
      </Suspense>
    </div>
  );
}
