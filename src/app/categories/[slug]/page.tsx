import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getCategory, listBrands, listCategories, listProducts } from "@/lib/db-repo";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { CatalogLayoutSkeleton } from "@/components/ui/Skeleton";
import { ShopCatalog } from "@/components/product/ShopCatalog";

export const metadata: Metadata = {
  title: "Category",
  description: "Browse direct-fit automotive components by category.",
};

async function LiveCategoryDetail({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const [category, products, categories, brands] = await Promise.all([
    getCategory(slug),
    listProducts({ category: slug }),
    listCategories(),
    listBrands(),
  ]);
  if (!category) notFound();

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Categories", href: "/categories" },
          { label: category.name },
        ]}
      />
      <ShopCatalog
        products={products}
        categories={categories}
        brands={brands}
        lockedCategory={category.slug}
        heading={category.name}
        subheading={category.description}
      />
    </>
  );
}

export default function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="site-container pb-12">
      <Suspense fallback={<div className="pt-4"><CatalogLayoutSkeleton /></div>}>
        <LiveCategoryDetail params={params} />
      </Suspense>
    </div>
  );
}
