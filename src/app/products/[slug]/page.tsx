import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  getProductBySlugDb,
  getRelatedProductsDb,
  listReviewsByProduct,
} from "@/lib/db-repo";
import { ProductDetailView } from "@/components/product/ProductDetailView";
import { ProductDetailSkeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Product Details",
  description: "Detailed automotive part specifications, reviews, and fitment.",
};

async function LiveProductDetail({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const product = await getProductBySlugDb(slug);
  if (!product) notFound();

  const [related, reviews] = await Promise.all([
    getRelatedProductsDb(product, 3),
    listReviewsByProduct(slug),
  ]);

  return <ProductDetailView product={product} related={related} reviews={reviews} />;
}

export default function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <LiveProductDetail params={params} />
    </Suspense>
  );
}
