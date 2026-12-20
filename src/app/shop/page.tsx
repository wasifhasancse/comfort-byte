import React, { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { listBrands, listCategories, listProducts } from "@/lib/db-repo";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { CatalogLayoutSkeleton } from "@/components/ui/Skeleton";
import { ShopCatalog } from "@/components/product/ShopCatalog";

export const metadata: Metadata = {
  title: "Shop Auto Parts",
  description:
    "Browse certified brakes, lighting, filters, suspension, batteries, ignition parts, and engine oils with vehicle fitment filtering.",
};

async function LiveShopCatalog() {
  await connection();
  const [products, categories, brands] = await Promise.all([
    listProducts(),
    listCategories(),
    listBrands(),
  ]);
  return <ShopCatalog products={products} categories={categories} brands={brands} />;
}

export default function ShopPage() {
  return (
    <div className="site-container pb-12">
      <Breadcrumb items={[{ label: "Shop" }]} />
      <Suspense fallback={<CatalogLayoutSkeleton />}>
        <LiveShopCatalog />
      </Suspense>
    </div>
  );
}
