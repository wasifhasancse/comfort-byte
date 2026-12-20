import React, { Suspense } from "react";
import { connection } from "next/server";
import {
  listAllReviews,
  listBrands,
  listCategories,
  listProducts,
  listPromoCodes,
} from "@/lib/db-repo";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { TrustStrip } from "@/components/home/TrustStrip";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { PopularMakesGrid } from "@/components/home/PopularMakesGrid";
import { FeatureFitmentRow } from "@/components/home/FeatureFitmentRow";
import { ProductCarousel } from "@/components/home/ProductCarousel";
import { ShopBySystem } from "@/components/home/ShopBySystem";
import { PromoBanners } from "@/components/home/PromoBanners";
import { DealsShowcase } from "@/components/home/DealsShowcase";
import { MaintenanceBundles } from "@/components/home/MaintenanceBundles";
import { HowItWorksSteps } from "@/components/home/HowItWorksSteps";
import { CompareQualityTable } from "@/components/home/CompareQualityTable";
import { GarageTipsSection } from "@/components/home/GarageTipsSection";
import { WorkshopProgramBanner } from "@/components/home/WorkshopProgramBanner";
import { BrandStrip } from "@/components/home/BrandStrip";
import { CustomerReviewsStrip } from "@/components/home/CustomerReviewsStrip";
import { HomeFaqSection } from "@/components/home/HomeFaqSection";
import { NewsletterBanner } from "@/components/home/NewsletterBanner";
import { HomeSectionsSkeleton } from "@/components/ui/Skeleton";

async function LiveStorefrontSections() {
  await connection();
  const [categories, brands, allProducts, promoCodes, reviews] = await Promise.all([
    listCategories(),
    listBrands(),
    listProducts(),
    listPromoCodes(true),
    listAllReviews(),
  ]);

  const bestSellers = allProducts.filter((p) => p.isBestseller);
  const featured = allProducts.filter((p) => p.isFeatured);
  const dealProducts = allProducts.filter(
    (p) => p.originalPrice && p.originalPrice > p.price
  );

  return (
    <>
      <CategoryGrid categories={categories} />
      <PopularMakesGrid />
      <div id="fitment">
        <FeatureFitmentRow />
      </div>
      <ProductCarousel
        title="Best Selling Parts"
        actionLabel="View All Products"
        actionHref="/shop?bestseller=true"
        products={bestSellers.length > 0 ? bestSellers : allProducts.slice(0, 6)}
        showAddToCart={false}
      />
      <ShopBySystem products={allProducts} />
      <PromoBanners />
      <ProductCarousel
        title="Featured Products"
        actionLabel="View All Products"
        actionHref="/shop"
        products={featured.length > 0 ? featured : allProducts.slice(0, 6)}
        showAddToCart
      />
      <DealsShowcase dealProducts={dealProducts} promoCodes={promoCodes} />
      <MaintenanceBundles products={allProducts} />
      <HowItWorksSteps />
      <CompareQualityTable />
      <BrandStrip brands={brands} />
      <GarageTipsSection />
      <CustomerReviewsStrip reviews={reviews} />
      <WorkshopProgramBanner />
      <HomeFaqSection />
    </>
  );
}

export default function HomePage() {
  return (
    <>
      <HeroCarousel />
      <TrustStrip />
      <Suspense fallback={<HomeSectionsSkeleton />}>
        <LiveStorefrontSections />
      </Suspense>
      <NewsletterBanner />
    </>
  );
}
