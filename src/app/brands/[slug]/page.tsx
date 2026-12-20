import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getBrand, listBrands, listCategories, listProducts } from "@/lib/db-repo";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { CatalogLayoutSkeleton } from "@/components/ui/Skeleton";
import { ShopCatalog } from "@/components/product/ShopCatalog";

export const metadata: Metadata = {
  title: "Brand",
  description: "Browse auto parts by partner brand.",
};

async function LiveBrandDetail({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const [brand, products, categories, brands] = await Promise.all([
    getBrand(slug),
    listProducts({ brand: slug }),
    listCategories(),
    listBrands(),
  ]);
  if (!brand) notFound();

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Brands", href: "/brands" },
          { label: brand.name },
        ]}
      />
      <ShopCatalog
        products={products}
        categories={categories}
        brands={brands}
        lockedBrand={brand.slug}
        heading={`${brand.name} Parts`}
        subheading={`${brand.specialty} · ${brand.country} (Est. ${brand.founded}). ${brand.description}`}
      />
    </>
  );
}

export default function BrandDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="site-container pb-12">
      <Suspense fallback={<div className="pt-4"><CatalogLayoutSkeleton /></div>}>
        <LiveBrandDetail params={params} />
      </Suspense>
    </div>
  );
}
