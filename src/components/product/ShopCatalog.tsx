"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FiSearch, FiSliders, FiX } from "react-icons/fi";
import type { Brand, Category, Product } from "@/types";
import { VEHICLE_FITMENT_OPTIONS } from "@/lib/catalog";
import { ProductCard } from "@/components/product/ProductCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";

interface ShopCatalogProps {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  lockedCategory?: string;
  lockedBrand?: string;
  heading?: string;
  subheading?: string;
}

export function ShopCatalog({
  products: sourceProducts,
  categories,
  brands,
  lockedCategory,
  lockedBrand,
  heading = "Shop Auto Parts",
  subheading = "Filter by category, brand, vehicle fitment, and price.",
}: ShopCatalogProps) {
  const router = useRouter();
  const sp = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 9;

  const q = sp.get("q") ?? "";
  const category = lockedCategory ?? sp.get("category") ?? "";
  const brand = lockedBrand ?? sp.get("brand") ?? "";
  const collection = sp.get("collection") ?? "";
  const make = sp.get("make") ?? "";
  const model = sp.get("model") ?? "";
  const year = sp.get("year") ?? "";
  const sort = sp.get("sort") ?? "featured";
  const inStock = sp.get("inStock") === "true";
  const deal = sp.get("deal") === "true";
  const bestseller = sp.get("bestseller") === "true";
  const maxPriceRaw = sp.get("maxPrice") ?? "";

  const updateParam = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(sp.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (!value) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    });
    const base = lockedCategory
      ? `/categories/${lockedCategory}`
      : lockedBrand
        ? `/brands/${lockedBrand}`
        : "/shop";
    setPage(1);
    const qs = next.toString();
    router.push(qs ? `${base}?${qs}` : base);
  };

  const clearAll = () => {
    const base = lockedCategory
      ? `/categories/${lockedCategory}`
      : lockedBrand
        ? `/brands/${lockedBrand}`
        : "/shop";
    router.push(base);
  };

  const selectedMakeObj = VEHICLE_FITMENT_OPTIONS.find((item) => item.make === make);
  const models = selectedMakeObj?.models ?? [];
  const selectedModelObj = models.find((m) => m.model === model);
  const years = selectedModelObj?.years ?? [];

  const products = useMemo(() => {
    let list = [...sourceProducts];
    if (q) {
      const needle = q.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(needle) ||
          p.tagline.toLowerCase().includes(needle) ||
          p.description.toLowerCase().includes(needle) ||
          p.brandName.toLowerCase().includes(needle) ||
          p.categoryName.toLowerCase().includes(needle) ||
          p.oemNumber.toLowerCase().includes(needle) ||
          p.sku.toLowerCase().includes(needle)
      );
    }
    if (category) list = list.filter((p) => p.categorySlug === category);
    if (brand) list = list.filter((p) => p.brandSlug === brand);
    if (collection) list = list.filter((p) => p.collection === collection);
    if (make) {
      const makeLower = make.toLowerCase();
      list = list.filter((p) =>
        p.fitment.some((fit) => {
          if (fit.make.toLowerCase() !== makeLower) return false;
          if (model && fit.model.toLowerCase() !== model.toLowerCase()) return false;
          if (year && !fit.years.includes(Number(year))) return false;
          return true;
        })
      );
    }
    if (deal) list = list.filter((p) => p.originalPrice && p.originalPrice > p.price);
    if (bestseller) list = list.filter((p) => p.isBestseller);
    if (inStock) list = list.filter((p) => p.stock > 0);
    if (maxPriceRaw) {
      const cap = Number(maxPriceRaw);
      if (Number.isFinite(cap)) list = list.filter((p) => p.price <= cap);
    }
    switch (sort) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      case "newest":
        list.sort((a, b) => (b.badge === "New" ? 1 : 0) - (a.badge === "New" ? 1 : 0));
        break;
      default:
        list.sort(
          (a, b) =>
            (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0) ||
            b.reviewCount - a.reviewCount
        );
        break;
    }
    return list;
  }, [sourceProducts, q, category, brand, collection, make, model, year, deal, bestseller, inStock, maxPriceRaw, sort]);

  const activeFiltersCount = [
    q,
    !lockedCategory ? category : "",
    !lockedBrand ? brand : "",
    collection,
    make,
    inStock ? "1" : "",
    deal ? "1" : "",
    bestseller ? "1" : "",
    maxPriceRaw,
  ].filter(Boolean).length;

  const filterSidebar = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-ink">Filters</h2>
        {activeFiltersCount > 0 ? (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-semibold text-brand hover:underline cursor-pointer"
          >
            Clear All
          </button>
        ) : null}
      </div>

      {/* Vehicle Fitment */}
      <div className="space-y-2.5 border-t border-border pt-4">
        <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">
          Vehicle Fitment
        </p>
        <Select
          aria-label="Filter by Make"
          value={make}
          onChange={(e) =>
            updateParam({ make: e.target.value || null, model: null, year: null })
          }
        >
          <option value="">All Makes</option>
          {VEHICLE_FITMENT_OPTIONS.map((v) => (
            <option key={v.make} value={v.make}>
              {v.make}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Filter by Model"
          value={model}
          disabled={!make}
          onChange={(e) => updateParam({ model: e.target.value || null, year: null })}
        >
          <option value="">All Models</option>
          {models.map((m) => (
            <option key={m.model} value={m.model}>
              {m.model}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Filter by Year"
          value={year}
          disabled={!model}
          onChange={(e) => updateParam({ year: e.target.value || null })}
        >
          <option value="">All Years</option>
          {years.map((yr) => (
            <option key={yr} value={yr}>
              {yr}
            </option>
          ))}
        </Select>
      </div>

      {/* Category Filter */}
      {!lockedCategory ? (
        <div className="space-y-2 border-t border-border pt-4">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">
            Category
          </p>
          <div className="custom-scrollbar space-y-1 max-h-60 overflow-y-auto overscroll-contain pr-1.5">
            <button
              type="button"
              onClick={() => updateParam({ category: null })}
              className={`block w-full rounded-btn px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                !category ? "bg-brand-soft font-semibold text-brand" : "text-ink-secondary hover:bg-surface"
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => updateParam({ category: cat.slug })}
                className={`block w-full rounded-btn px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                  category === cat.slug
                    ? "bg-brand-soft font-semibold text-brand"
                    : "text-ink-secondary hover:bg-surface"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Brand Filter */}
      {!lockedBrand ? (
        <div className="space-y-2 border-t border-border pt-4">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">
            Brand
          </p>
          <Select
            aria-label="Filter by Brand"
            value={brand}
            onChange={(e) => updateParam({ brand: e.target.value || null })}
          >
            <option value="">All Brands</option>
            {brands.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.name}
              </option>
            ))}
          </Select>
        </div>
      ) : null}

      {/* Price Cap */}
      <div className="space-y-2 border-t border-border pt-4">
        <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">
          Maximum Price
        </p>
        <Select
          aria-label="Maximum Price"
          value={maxPriceRaw}
          onChange={(e) => updateParam({ maxPrice: e.target.value || null })}
        >
          <option value="">Any Price</option>
          <option value="50">Up to £50</option>
          <option value="100">Up to £100</option>
          <option value="250">Up to £250</option>
          <option value="500">Up to £500</option>
        </Select>
      </div>

      {/* Availability & Deals */}
      <div className="space-y-2.5 border-t border-border pt-4 text-xs">
        <label className="flex items-center gap-2 cursor-pointer text-ink">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => updateParam({ inStock: e.target.checked ? "true" : null })}
            className="h-4 w-4 accent-brand"
          />
          <span>In Stock Only</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer text-ink">
          <input
            type="checkbox"
            checked={deal}
            onChange={(e) => updateParam({ deal: e.target.checked ? "true" : null })}
            className="h-4 w-4 accent-brand"
          />
          <span>On Sale / Discounted</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col gap-4 border-b border-border pb-5 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0 flex-1">
          <h1 className="page-title font-extrabold text-ink">{heading}</h1>
          <p className="mt-1 text-sm text-ink-secondary max-w-2xl">{subheading}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFiltersOpen((prev) => !prev)}
            className="lg:hidden"
          >
            <FiSliders aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Filters{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ""}</span>
          </Button>
          <span className="text-xs text-ink-muted whitespace-nowrap">
            {products.length} product{products.length === 1 ? "" : "s"}
          </span>
          <div className="w-48 shrink-0">
            <Select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => updateParam({ sort: e.target.value })}
            >
              <option value="featured">Sort: Popular</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest Arrivals</option>
            </Select>
          </div>
        </div>
      </div>

      {/* Active filter pills */}
      {activeFiltersCount > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {q ? (
            <button
              type="button"
              onClick={() => updateParam({ q: null })}
              className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink hover:border-border-strong cursor-pointer"
            >
              <span>Search: {q}</span>
              <FiX aria-hidden="true" className="h-3 w-3" />
            </button>
          ) : null}
          {make ? (
            <button
              type="button"
              onClick={() => updateParam({ make: null, model: null, year: null })}
              className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink hover:border-border-strong cursor-pointer"
            >
              <span>{[year, make, model].filter(Boolean).join(" ")}</span>
              <FiX aria-hidden="true" className="h-3 w-3" />
            </button>
          ) : null}
          {collection ? (
            <button
              type="button"
              onClick={() => updateParam({ collection: null })}
              className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink hover:border-border-strong cursor-pointer"
            >
              <span>Collection: {collection}</span>
              <FiX aria-hidden="true" className="h-3 w-3" />
            </button>
          ) : null}
          {bestseller ? <Badge tone="brand">Bestsellers</Badge> : null}
          {deal ? <Badge tone="brand">Sale Items</Badge> : null}
        </div>
      ) : null}

      {/* Mobile collapsible filters */}
      {filtersOpen ? (
        <div className="rounded-card border border-border bg-bg p-5 lg:hidden">
          {filterSidebar}
        </div>
      ) : null}

      {/* Grid Layout */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 rounded-card border border-border bg-bg p-5">
            {filterSidebar}
          </div>
        </aside>

        <div className="lg:col-span-9">
          {products.length === 0 ? (
            <EmptyState
              icon={<FiSearch className="h-6 w-6" />}
              title="No matching parts found"
              description="Try clearing one of your active filters, selecting a different vehicle year, or searching by OEM number."
            >
              <Button pill onClick={clearAll}>Reset Filters</Button>
            </EmptyState>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {products
                  .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
                  .map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
              </div>
              <div className="rounded-card border border-border bg-bg overflow-hidden">
                <Pagination
                  page={page}
                  pageSize={PAGE_SIZE}
                  total={products.length}
                  onPageChange={(next) => {
                    setPage(next);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="border-t-0"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
