"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  FiAlertTriangle,
  FiBox,
  FiCheckCircle,
  FiCopy,
  FiDownload,
  FiEdit2,
  FiExternalLink,
  FiImage,
  FiLayers,
  FiPackage,
  FiPlus,
  FiRefreshCw,
  FiTag,
  FiTrash2,
} from "react-icons/fi";
import type {
  Brand,
  Category,
  Product,
  ProductFitment,
  ProductSpec,
  ProductVariant,
} from "@/types";
import { VEHICLE_FITMENT_OPTIONS } from "@/lib/catalog";
import { cn, formatCurrency } from "@/lib/format";
import {
  csvCell,
  generateUniqueSku,
  generateUniqueSlug,
  normalizeSku,
  toSlug,
} from "@/lib/product-codes";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { Tooltip } from "@/components/ui/Tooltip";
import { useStore } from "@/components/providers/StoreProvider";

type ProductTab = "basics" | "pricing" | "media" | "details";

const IMAGE_PRESETS = [
  { src: "/images/part-brakes.jpg", label: "Brakes" },
  { src: "/images/part-brake-pads.jpg", label: "Brake Pads" },
  { src: "/images/part-headlight.jpg", label: "Headlight" },
  { src: "/images/part-headlight-installed.jpg", label: "Light Installed" },
  { src: "/images/part-taillight.jpg", label: "Tail Light" },
  { src: "/images/part-filters.jpg", label: "Oil Filters" },
  { src: "/images/part-air-filter.jpg", label: "Air Filter" },
  { src: "/images/part-engine.jpg", label: "Engine" },
  { src: "/images/part-suspension.jpg", label: "Suspension" },
  { src: "/images/part-belts.jpg", label: "Belts & Drive" },
  { src: "/images/part-oil.jpg", label: "Engine Oil" },
];

interface ProductFormState {
  id: string;
  name: string;
  slug: string;
  slugTouched: boolean;
  tagline: string;
  description: string;
  highlightsText: string;
  categorySlug: string;
  brandSlug: string;
  oemNumber: string;
  sku: string;
  skuTouched: boolean;
  price: string;
  originalPrice: string;
  stock: string;
  badge: string;
  collection: string;
  isFeatured: boolean;
  isBestseller: boolean;
  images: string[];
  featureImage: string;
  variants: ProductVariant[];
  specs: ProductSpec[];
  fitment: ProductFitment[];
  warranty: string;
  weightKg: string;
}

const DEFAULT_FORM: ProductFormState = {
  id: "",
  name: "",
  slug: "",
  slugTouched: false,
  tagline: "",
  description: "",
  highlightsText: "",
  categorySlug: "",
  brandSlug: "",
  oemNumber: "",
  sku: "",
  skuTouched: false,
  price: "49.99",
  originalPrice: "",
  stock: "20",
  badge: "",
  collection: "maintenance",
  isFeatured: false,
  isBestseller: false,
  images: ["/images/part-brakes.jpg"],
  featureImage: "/images/part-brakes.jpg",
  variants: [{ id: "standard", label: "Standard", hex: "#111318", priceDelta: 0 }],
  specs: [{ label: "Material", value: "" }],
  fitment: [],
  warranty: "2 Years Warranty",
  weightKg: "1.5",
};

const MODAL_TABS: Array<{ id: ProductTab; label: string; icon: React.ReactNode }> = [
  { id: "basics", label: "Basic Info", icon: <FiBox className="h-3.5 w-3.5" /> },
  { id: "pricing", label: "Pricing & Stock", icon: <FiTag className="h-3.5 w-3.5" /> },
  { id: "media", label: "Media Gallery", icon: <FiImage className="h-3.5 w-3.5" /> },
  { id: "details", label: "Variants, Specs & Fitment", icon: <FiLayers className="h-3.5 w-3.5" /> },
];

export function AdminProductsManager() {
  const { notify } = useStore();
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(() => searchParams.get("q") ?? "");
  const [filterCat, setFilterCat] = useState(() => searchParams.get("category") ?? "");
  const [filterBrand, setFilterBrand] = useState("");
  const [filterStock, setFilterStock] = useState<"all" | "in" | "low" | "out">(
    () => (searchParams.get("stock") === "low" ? "low" : "all")
  );
  const [sortBy, setSortBy] = useState<"newest" | "name" | "price-asc" | "price-desc" | "stock-asc">("newest");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8;

  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ProductTab>("basics");
  const [form, setForm] = useState<ProductFormState>(DEFAULT_FORM);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [fitMake, setFitMake] = useState<string>(VEHICLE_FITMENT_OPTIONS[0]?.make ?? "BMW");
  const [fitModel, setFitModel] = useState<string>(
    VEHICLE_FITMENT_OPTIONS[0]?.models[0]?.model ?? "3 Series"
  );
  const [fitYearsInput, setFitYearsInput] = useState("2019, 2020, 2021, 2022, 2023");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, cRes, bRes] = await Promise.all([
        fetch("/api/admin/products?sort=newest", { cache: "no-store" }),
        fetch("/api/admin/categories", { cache: "no-store" }),
        fetch("/api/admin/brands", { cache: "no-store" }),
      ]);
      if (pRes.ok) {
        const pd = (await pRes.json()) as { items: Product[] };
        setProducts(pd.items);
      }
      if (cRes.ok) {
        const cd = (await cRes.json()) as { items: Category[] };
        setCategories(cd.items);
      }
      if (bRes.ok) {
        const bd = (await bRes.json()) as { items: Brand[] };
        setBrands(bd.items);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => void loadAll(), 0);
    return () => window.clearTimeout(t);
  }, [loadAll]);

  const otherProducts = useMemo(
    () => products.filter((p) => p.id !== form.id),
    [products, form.id]
  );

  const existingSlugs = useMemo(
    () => otherProducts.map((p) => p.slug),
    [otherProducts]
  );

  const existingSkus = useMemo(
    () => otherProducts.map((p) => p.sku),
    [otherProducts]
  );

  const slugConflict = useMemo(() => {
    const normalized = toSlug(form.slug);
    if (!normalized) return null;
    return otherProducts.find((p) => p.slug.toLowerCase() === normalized) ?? null;
  }, [form.slug, otherProducts]);

  const skuConflict = useMemo(() => {
    const normalized = normalizeSku(form.sku);
    if (!normalized) return null;
    return otherProducts.find((p) => normalizeSku(p.sku) === normalized) ?? null;
  }, [form.sku, otherProducts]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (filterCat && p.categorySlug !== filterCat) return false;
      if (filterBrand && p.brandSlug !== filterBrand) return false;
      if (filterStock === "in" && p.stock <= 10) return false;
      if (filterStock === "low" && (p.stock === 0 || p.stock > 10)) return false;
      if (filterStock === "out" && p.stock > 0) return false;
      if (q) {
        const hit =
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.oemNumber.toLowerCase().includes(q) ||
          p.brandName.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === "price-asc") sorted.sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") sorted.sort((a, b) => b.price - a.price);
    if (sortBy === "stock-asc") sorted.sort((a, b) => a.stock - b.stock);
    return sorted;
  }, [products, search, filterCat, filterBrand, filterStock, sortBy]);

  const stockStats = useMemo(
    () => ({
      total: products.length,
      inStock: products.filter((p) => p.stock > 10).length,
      low: products.filter((p) => p.stock > 0 && p.stock <= 10).length,
      out: products.filter((p) => p.stock === 0).length,
    }),
    [products]
  );

  const openCreate = () => {
    const defaultCat = categories[0]?.slug ?? "brakes";
    const defaultBrand = brands[0]?.slug ?? "bosch";
    const autoSku = generateUniqueSku(
      defaultBrand,
      defaultCat,
      "New Part",
      products.map((p) => p.sku)
    );
    setForm({
      ...DEFAULT_FORM,
      categorySlug: defaultCat,
      brandSlug: defaultBrand,
      slug: "",
      slugTouched: false,
      sku: autoSku,
      skuTouched: false,
      images: ["/images/part-brakes.jpg"],
      featureImage: "/images/part-brakes.jpg",
      variants: [{ id: "standard", label: "Standard", hex: "#111318", priceDelta: 0 }],
      specs: [],
      fitment: [],
    });
    setActiveTab("basics");
    setNewImageUrl("");
    setError(null);
    setModalOpen(true);
  };

  const openDuplicate = (p: Product) => {
    const copyName = `${p.name} Copy`;
    const autoSlug = generateUniqueSlug(copyName, products.map((x) => x.slug));
    const autoSku = generateUniqueSku(
      p.brandSlug,
      p.categorySlug,
      copyName,
      products.map((x) => x.sku)
    );
    setForm({
      id: "",
      name: copyName,
      slug: autoSlug,
      slugTouched: false,
      tagline: p.tagline,
      description: p.description,
      highlightsText: p.highlights.join("\n"),
      categorySlug: p.categorySlug,
      brandSlug: p.brandSlug,
      oemNumber: p.oemNumber,
      sku: autoSku,
      skuTouched: false,
      price: String(p.price),
      originalPrice: p.originalPrice ? String(p.originalPrice) : "",
      stock: String(p.stock),
      badge: p.badge ?? "",
      collection: p.collection ?? "",
      isFeatured: p.isFeatured,
      isBestseller: p.isBestseller,
      images: p.images.length > 0 ? [...p.images] : ["/images/part-brakes.jpg"],
      featureImage: p.featureImage || p.images[0] || "/images/part-brakes.jpg",
      variants:
        p.variants.length > 0
          ? p.variants.map((v) => ({ ...v }))
          : [{ id: "standard", label: "Standard", hex: "#111318", priceDelta: 0 }],
      specs: p.specs.map((s) => ({ ...s })),
      fitment: p.fitment.map((f) => ({ ...f, years: [...f.years] })),
      warranty: p.warranty,
      weightKg: String(p.weightKg),
    });
    setActiveTab("basics");
    setNewImageUrl("");
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setForm({
      id: p.id,
      name: p.name,
      slug: p.slug,
      slugTouched: true,
      tagline: p.tagline,
      description: p.description,
      highlightsText: p.highlights.join("\n"),
      categorySlug: p.categorySlug,
      brandSlug: p.brandSlug,
      oemNumber: p.oemNumber,
      sku: p.sku,
      skuTouched: true,
      price: String(p.price),
      originalPrice: p.originalPrice ? String(p.originalPrice) : "",
      stock: String(p.stock),
      badge: p.badge ?? "",
      collection: p.collection ?? "",
      isFeatured: p.isFeatured,
      isBestseller: p.isBestseller,
      images: p.images.length > 0 ? p.images : ["/images/part-brakes.jpg"],
      featureImage: p.featureImage || p.images[0] || "/images/part-brakes.jpg",
      variants:
        p.variants.length > 0
          ? p.variants
          : [{ id: "standard", label: "Standard", hex: "#111318", priceDelta: 0 }],
      specs: p.specs.map((s) => ({ ...s })),
      fitment: p.fitment.map((f) => ({ ...f, years: [...f.years] })),
      warranty: p.warranty,
      weightKg: String(p.weightKg),
    });
    setActiveTab("basics");
    setNewImageUrl("");
    setError(null);
    setModalOpen(true);
  };

  const handleExportCsv = () => {
    const header = ["SKU", "Name", "Slug", "Category", "Brand", "OEM", "Price (GBP)", "Original Price", "Stock", "Featured", "Bestseller"];
    const rows = filteredProducts.map((p) => [
      p.sku,
      p.name,
      p.slug,
      p.categoryName,
      p.brandName,
      p.oemNumber,
      p.price.toFixed(2),
      p.originalPrice ? p.originalPrice.toFixed(2) : "",
      p.stock,
      p.isFeatured ? "Yes" : "No",
      p.isBestseller ? "Yes" : "No",
    ]);
    const csv = [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ai-automotive-products.csv";
    link.click();
    URL.revokeObjectURL(url);
    notify(`Exported ${filteredProducts.length} product(s) to CSV.`);
  };

  const addGalleryImage = (src: string) => {
    const trimmed = src.trim();
    if (!trimmed) return;
    setForm((prev) => {
      if (prev.images.includes(trimmed)) return prev;
      return {
        ...prev,
        images: [...prev.images, trimmed],
        featureImage: prev.featureImage || trimmed,
      };
    });
  };

  const setPrimaryImage = (src: string) => {
    setForm((prev) => ({
      ...prev,
      images: [src, ...prev.images.filter((img) => img !== src)],
    }));
  };

  const removeGalleryImage = (src: string) => {
    setForm((prev) => {
      const next = prev.images.filter((img) => img !== src);
      const fallback = next.length > 0 ? next : ["/images/part-brakes.jpg"];
      return {
        ...prev,
        images: fallback,
        featureImage: prev.featureImage === src ? fallback[0] : prev.featureImage,
      };
    });
  };

  const handleAddFitment = () => {
    const years = fitYearsInput
      .split(/[,\s]+/)
      .map((y) => Number(y.trim()))
      .filter((y) => Number.isInteger(y) && y >= 1980 && y <= 2035);
    if (!fitMake || !fitModel || years.length === 0) {
      setError("Select a vehicle make, model, and at least one valid year (1980–2035).");
      return;
    }
    setError(null);
    const uniqueYears = Array.from(new Set(years)).sort((a, b) => a - b);
    setForm((prev) => {
      const existingIdx = prev.fitment.findIndex(
        (f) => f.make === fitMake && f.model === fitModel
      );
      if (existingIdx >= 0) {
        const updated = [...prev.fitment];
        updated[existingIdx] = {
          make: fitMake,
          model: fitModel,
          years: Array.from(new Set([...updated[existingIdx].years, ...uniqueYears])).sort(
            (a, b) => a - b
          ),
        };
        return { ...prev, fitment: updated };
      }
      return { ...prev, fitment: [...prev.fitment, { make: fitMake, model: fitModel, years: uniqueYears }] };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const computedSlug = toSlug(form.slug || trimmedName);
    const trimmedSku = normalizeSku(form.sku);
    const parsedPrice = Number(form.price);

    if (!trimmedName || !computedSlug || !trimmedSku || !form.categorySlug || !form.brandSlug) {
      setActiveTab("basics");
      setError("Product name, slug, SKU, category, and brand are required.");
      return;
    }
    if (slugConflict) {
      setActiveTab("basics");
      setError(`URL slug "${computedSlug}" is already used by "${slugConflict.name}". Click Regenerate to create a unique slug.`);
      return;
    }
    if (skuConflict) {
      setActiveTab("basics");
      setError(`SKU "${trimmedSku}" is already used by "${skuConflict.name}". Click Regenerate to create a unique SKU.`);
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setActiveTab("pricing");
      setError("Enter a valid non-negative price.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const isEdit = Boolean(form.id);
      const url = isEdit
        ? `/api/admin/products/${encodeURIComponent(form.id)}`
        : "/api/admin/products";
      const cleanImages = form.images.map((i) => i.trim()).filter(Boolean);
      const cleanVariants = form.variants
        .map((v, idx) => ({
          id: v.id || toSlug(v.label) || `variant-${idx + 1}`,
          label: v.label.trim(),
          hex: v.hex || "#111318",
          priceDelta: Number(v.priceDelta) || 0,
        }))
        .filter((v) => v.label.length > 0);
      const cleanSpecs = form.specs
        .map((s) => ({ label: s.label.trim(), value: s.value.trim() }))
        .filter((s) => s.label && s.value);

      const res = await fetch(url, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          slug: computedSlug,
          tagline: form.tagline.trim(),
          description: form.description.trim(),
          highlights: form.highlightsText
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean),
          categorySlug: form.categorySlug,
          brandSlug: form.brandSlug,
          oemNumber: form.oemNumber.trim(),
          sku: trimmedSku,
          price: parsedPrice,
          originalPrice:
            form.originalPrice && Number(form.originalPrice) > 0
              ? Number(form.originalPrice)
              : null,
          stock: Math.max(0, Math.floor(Number(form.stock) || 0)),
          badge: form.badge || null,
          collection: form.collection || null,
          isFeatured: form.isFeatured,
          isBestseller: form.isBestseller,
          images: cleanImages.length > 0 ? cleanImages : ["/images/part-brakes.jpg"],
          featureImage: form.featureImage.trim() || cleanImages[0] || "/images/part-brakes.jpg",
          variants:
            cleanVariants.length > 0
              ? cleanVariants
              : [{ id: "standard", label: "Standard", hex: "#111318" }],
          specs: cleanSpecs,
          fitment: form.fitment,
          warranty: form.warranty.trim() || "2 Years Warranty",
          weightKg: Number(form.weightKg) || 1,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to save product.");
        return;
      }
      setModalOpen(false);
      notify(isEdit ? "Product updated." : "Product added.");
      await loadAll();
    } catch {
      setError("Network error while saving product.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: Product) => {
    if (!window.confirm(`Delete product "${p.name}"?`)) return;
    const res = await fetch(`/api/admin/products/${encodeURIComponent(p.id)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      notify("Unable to delete product.", "error");
      return;
    }
    notify(`Deleted "${p.name}".`, "info");
    await loadAll();
  };

  const priceNum = Number(form.price) || 0;
  const origNum = Number(form.originalPrice) || 0;
  const hasDiscount = origNum > priceNum && priceNum > 0;
  const discountPct = hasDiscount ? Math.round(((origNum - priceNum) / origNum) * 100) : 0;
  const stockNum = Math.max(0, Math.floor(Number(form.stock) || 0));
  const selectedMakeObj = VEHICLE_FITMENT_OPTIONS.find((m) => m.make === fitMake);
  const availableModels = selectedMakeObj?.models ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="page-title font-extrabold text-ink">Products</h1>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Add new auto parts, auto-generate unique SKUs and URL slugs, and manage inventory.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={handleExportCsv} disabled={filteredProducts.length === 0}>
            <FiDownload aria-hidden="true" className="h-4 w-4" />
            <span>Export CSV</span>
          </Button>
          <Button onClick={openCreate}>
            <FiPlus aria-hidden="true" className="h-4 w-4" />
            <span>Add Product</span>
          </Button>
        </div>
      </div>

      {/* Catalog Stock KPI Strip */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {[
          { label: "Total Parts", value: stockStats.total, note: "Active catalog SKUs", icon: FiBox, target: "all" as const },
          { label: "Healthy Stock", value: stockStats.inStock, note: "More than 10 units", icon: FiCheckCircle, target: "in" as const },
          { label: "Low Stock", value: stockStats.low, note: "1 to 10 units left", icon: FiAlertTriangle, target: "low" as const },
          { label: "Out of Stock", value: stockStats.out, note: "Needs restocking", icon: FiPackage, target: "out" as const },
        ].map((stat) => {
          const Icon = stat.icon;
          const isSelected = filterStock === stat.target;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={() => {
                setFilterStock(stat.target);
                setPage(1);
              }}
              className="text-left cursor-pointer"
            >
              <Card
                padding="md"
                className={cn(
                  "flex items-start justify-between gap-3 transition-colors",
                  isSelected ? "border-brand" : "hover:border-border-strong"
                )}
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-ink">{stat.value}</p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">{stat.note}</p>
                </div>
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-brand">
                  <Icon aria-hidden="true" className="h-4 w-4" />
                </span>
              </Card>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <Card padding="sm" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, SKU, slug, OEM..."
            className="h-10 w-full rounded-input border border-border-strong bg-bg px-3.5 text-sm text-ink focus:border-brand focus:outline-none"
          />
        </div>
        <div className="lg:col-span-3">
          <Select
            aria-label="Filter by category"
            value={filterCat}
            onChange={(e) => {
              setFilterCat(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="lg:col-span-2">
          <Select
            aria-label="Filter by brand"
            value={filterBrand}
            onChange={(e) => {
              setFilterBrand(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Brands</option>
            {brands.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="lg:col-span-3">
          <Select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as typeof sortBy);
              setPage(1);
            }}
          >
            <option value="newest">Sort: Default / Newest</option>
            <option value="name">Sort: Name (A–Z)</option>
            <option value="price-asc">Sort: Price Low to High</option>
            <option value="price-desc">Sort: Price High to Low</option>
            <option value="stock-asc">Sort: Stock Low to High</option>
          </Select>
        </div>
      </Card>

      <Card padding="none" className="overflow-hidden">
        {loading ? (
          <TableSkeleton rows={6} cols={8} />
        ) : filteredProducts.length === 0 ? (
          <div className="p-5">
            <EmptyState
              compact
              icon={<FiBox className="h-5 w-5" />}
              title="No matching products"
              description="Adjust your search query or filters, or add a new auto part."
            >
              <div className="flex flex-wrap justify-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearch("");
                    setFilterCat("");
                    setFilterBrand("");
                    setFilterStock("all");
                    setPage(1);
                  }}
                >
                  Clear Filters
                </Button>
                <Button size="sm" onClick={openCreate}>Add Product</Button>
              </div>
            </EmptyState>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface text-xs text-ink-muted">
                <tr>
                  <th className="px-4 py-3 w-12">#</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Flags</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredProducts
                  .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
                  .map((p, idx) => (
                  <tr key={p.id} className="hover:bg-surface/40">
                    <td className="px-4 py-3 font-mono text-xs text-ink-muted">
                      {(page - 1) * PAGE_SIZE + idx + 1}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-12 shrink-0 overflow-hidden rounded-btn border border-border bg-surface">
                          <Image
                            src={p.images[0] ?? "/images/part-brakes.jpg"}
                            alt={p.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink max-w-52">{p.name}</p>
                          <p className="text-xs text-ink-muted">{p.brandName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">{p.categoryName}</td>
                    <td className="px-4 py-3 font-mono text-xs text-ink-secondary">{p.sku}</td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-ink">{formatCurrency(p.price)}</div>
                      {p.originalPrice ? (
                        <div className="text-[11px] text-ink-muted line-through">
                          {formatCurrency(p.originalPrice)}
                        </div>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={p.stock === 0 ? "brand" : p.stock <= 10 ? "warning" : "success"}>
                        {p.stock}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {p.isFeatured ? <Badge tone="neutral">Featured</Badge> : null}
                        {p.isBestseller ? <Badge tone="brand">Bestseller</Badge> : null}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Tooltip label="View on storefront">
                          <Link
                            href={`/products/${p.slug}`}
                            target="_blank"
                            aria-label={`View ${p.name} on storefront`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-btn border border-border text-ink-secondary hover:border-ink hover:text-ink"
                          >
                            <FiExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                          </Link>
                        </Tooltip>
                        <Tooltip label="Duplicate product">
                          <button
                            type="button"
                            onClick={() => openDuplicate(p)}
                            aria-label={`Duplicate ${p.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-btn border border-border text-ink-secondary hover:border-ink hover:text-ink cursor-pointer"
                          >
                            <FiCopy aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                        </Tooltip>
                        <Tooltip label="Edit product">
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            aria-label={`Edit ${p.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-btn border border-border text-ink-secondary hover:border-ink hover:text-ink cursor-pointer"
                          >
                            <FiEdit2 aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                        </Tooltip>
                        <Tooltip label="Delete product" align="end">
                          <button
                            type="button"
                            onClick={() => void handleDelete(p)}
                            aria-label={`Delete ${p.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-btn border border-border text-ink-secondary hover:border-brand hover:text-brand cursor-pointer"
                          >
                            <FiTrash2 aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                        </Tooltip>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={filteredProducts.length}
              onPageChange={setPage}
            />
          </div>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? "Edit Product" : "Add New Product"}
        description="Configure catalog classification, auto-generated unique SKU & slug, pricing, gallery, specs, and fitment."
        icon={<FiBox className="h-4 w-4" />}
        maxWidth="2xl"
        subheader={
          <div className="flex items-center gap-1 overflow-x-auto px-5 py-2.5 sm:px-6 no-scrollbar">
            {MODAL_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-btn px-3 py-2 text-xs font-semibold transition-colors cursor-pointer",
                  activeTab === tab.id
                    ? "bg-bg text-ink border border-border"
                    : "border border-transparent text-ink-secondary hover:text-ink"
                )}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        }
        footer={
          <>
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-muted">
              <span>{form.images.length} image(s)</span>
              <span>·</span>
              <span>{form.variants.filter((v) => v.label.trim()).length} variant(s)</span>
              <span>·</span>
              <span>{form.specs.filter((s) => s.label.trim() && s.value.trim()).length} spec(s)</span>
              <span>·</span>
              <span>{form.fitment.length} vehicle(s)</span>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                form="product-modal-form"
                disabled={saving || Boolean(slugConflict) || Boolean(skuConflict)}
              >
                {saving ? "Saving..." : form.id ? "Update Product" : "Create Product"}
              </Button>
            </div>
          </>
        }
      >
        <form id="product-modal-form" onSubmit={handleSave} className="space-y-5">
          {error ? (
            <div className="rounded-input border border-brand-border bg-brand-soft px-3.5 py-2.5 text-xs font-medium text-brand">
              {error}
            </div>
          ) : null}

          {activeTab === "basics" ? (
            <div className="space-y-5">
              <div className="rounded-card border border-border bg-surface/40 p-4 space-y-4">
                <div className="border-b border-border pb-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-ink">
                    Identity &amp; Classification
                  </h4>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Product Name"
                    required
                    value={form.name}
                    onChange={(e) => {
                      const nextName = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        name: nextName,
                        slug: prev.slugTouched
                          ? prev.slug
                          : generateUniqueSlug(nextName, existingSlugs),
                        sku: prev.skuTouched
                          ? prev.sku
                          : generateUniqueSku(
                              prev.brandSlug,
                              prev.categorySlug,
                              nextName || "Part",
                              existingSkus
                            ),
                      }));
                    }}
                    placeholder="Carbon Brake Rotor Set"
                  />
                  <div className="space-y-1.5">
                    <div className="flex items-end gap-2">
                      <Input
                        label="URL Slug"
                        required
                        value={form.slug}
                        onChange={(e) =>
                          setForm({ ...form, slug: e.target.value, slugTouched: true })
                        }
                        placeholder="carbon-brake-rotor-set"
                      />
                      <Tooltip label="Auto-generate unique slug" align="end">
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              slug: generateUniqueSlug(prev.name || "auto-part", existingSlugs),
                              slugTouched: false,
                            }))
                          }
                          aria-label="Auto-generate unique slug"
                          className="inline-flex h-10.5 w-10.5 shrink-0 items-center justify-center rounded-input border border-border-strong bg-bg text-ink-secondary hover:border-ink hover:text-ink cursor-pointer"
                        >
                          <FiRefreshCw aria-hidden="true" className="h-4 w-4" />
                        </button>
                      </Tooltip>
                    </div>
                    {slugConflict ? (
                      <p className="text-[11px] font-medium text-brand">
                        Already used by &ldquo;{slugConflict.name}&rdquo;. Click regenerate for a unique slug.
                      </p>
                    ) : (
                      <p className="text-[11px] text-ink-muted">
                        /products/{toSlug(form.slug || form.name) || "product-slug"}
                        {toSlug(form.slug) ? " · Unique" : " · Auto-generated"}
                      </p>
                    )}
                  </div>
                  <Select
                    label="Category"
                    required
                    value={form.categorySlug}
                    onChange={(e) => {
                      const nextCat = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        categorySlug: nextCat,
                        sku: prev.skuTouched
                          ? prev.sku
                          : generateUniqueSku(
                              prev.brandSlug,
                              nextCat,
                              prev.name || "Part",
                              existingSkus
                            ),
                      }));
                    }}
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </Select>
                  <Select
                    label="Brand"
                    required
                    value={form.brandSlug}
                    onChange={(e) => {
                      const nextBrand = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        brandSlug: nextBrand,
                        sku: prev.skuTouched
                          ? prev.sku
                          : generateUniqueSku(
                              nextBrand,
                              prev.categorySlug,
                              prev.name || "Part",
                              existingSkus
                            ),
                      }));
                    }}
                  >
                    {brands.map((b) => (
                      <option key={b.slug} value={b.slug}>
                        {b.name}
                      </option>
                    ))}
                  </Select>
                  <div className="space-y-1.5">
                    <div className="flex items-end gap-2">
                      <Input
                        label="SKU"
                        required
                        value={form.sku}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            sku: e.target.value.toUpperCase(),
                            skuTouched: true,
                          })
                        }
                        placeholder="BRM-BRK-CBR-101"
                      />
                      <Tooltip label="Auto-generate unique SKU" align="end">
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              sku: generateUniqueSku(
                                prev.brandSlug,
                                prev.categorySlug,
                                prev.name || "Part",
                                existingSkus
                              ),
                              skuTouched: false,
                            }))
                          }
                          aria-label="Auto-generate unique SKU"
                          className="inline-flex h-10.5 w-10.5 shrink-0 items-center justify-center rounded-input border border-border-strong bg-bg text-ink-secondary hover:border-ink hover:text-ink cursor-pointer"
                        >
                          <FiRefreshCw aria-hidden="true" className="h-4 w-4" />
                        </button>
                      </Tooltip>
                    </div>
                    {skuConflict ? (
                      <p className="text-[11px] font-medium text-brand">
                        Already used by &ldquo;{skuConflict.name}&rdquo;. Click regenerate for a unique SKU.
                      </p>
                    ) : (
                      <p className="text-[11px] text-ink-muted">
                        {normalizeSku(form.sku)
                          ? "Unique internal stock code"
                          : "Auto-generated from brand, category, and name"}
                      </p>
                    )}
                  </div>
                  <Input
                    label="OEM Reference Number"
                    value={form.oemNumber}
                    onChange={(e) => setForm({ ...form, oemNumber: e.target.value })}
                    placeholder="34116860999"
                    hint="Searchable by customers in header search."
                  />
                  <Select
                    label="Collection"
                    value={form.collection}
                    onChange={(e) => setForm({ ...form, collection: e.target.value })}
                  >
                    <option value="">None</option>
                    <option value="performance">Performance</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="electrical">Electrical</option>
                    <option value="lighting">Lighting</option>
                  </Select>
                  <Select
                    label="Storefront Badge"
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  >
                    <option value="">None</option>
                    <option value="Bestseller">Bestseller</option>
                    <option value="Popular">Popular</option>
                    <option value="Sale">Sale</option>
                    <option value="New">New</option>
                  </Select>
                </div>
              </div>

              <div className="rounded-card border border-border bg-surface/40 p-4 space-y-4">
                <div className="border-b border-border pb-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-ink">
                    Copy &amp; Highlights
                  </h4>
                </div>
                <Input
                  label="Tagline"
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  placeholder="Low-dust ceramic compound with slotted heat dissipation"
                  hint="Short one-line summary shown under the product title."
                />
                <Textarea
                  label="Full Description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Explain construction, performance benefits, installation guidance, and OEM compatibility."
                />
                <Textarea
                  label="Key Highlights (one bullet per line)"
                  value={form.highlightsText}
                  onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                  placeholder={"Direct bolt-on OE replacement\nAnti-corrosion zinc coating\nIncludes mounting hardware"}
                  hint="Each non-empty line renders as a separate bullet on the product page."
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex items-start gap-2.5 rounded-card border border-border bg-bg p-3.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                    className="mt-0.5 h-4 w-4 accent-brand"
                  />
                  <span>
                    <span className="block text-xs font-semibold text-ink">Featured Product</span>
                    <span className="block text-[11px] text-ink-muted">
                      Display in homepage Featured Products carousel.
                    </span>
                  </span>
                </label>
                <label className="flex items-start gap-2.5 rounded-card border border-border bg-bg p-3.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isBestseller}
                    onChange={(e) => setForm({ ...form, isBestseller: e.target.checked })}
                    className="mt-0.5 h-4 w-4 accent-brand"
                  />
                  <span>
                    <span className="block text-xs font-semibold text-ink">Best Selling Part</span>
                    <span className="block text-[11px] text-ink-muted">
                      Display in homepage Best Selling Parts row.
                    </span>
                  </span>
                </label>
              </div>
            </div>
          ) : null}

          {activeTab === "pricing" ? (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-4 rounded-card border border-border bg-surface/40 p-4 lg:col-span-7">
                <div className="border-b border-border pb-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-ink">
                    Pricing, Stock &amp; Logistics
                  </h4>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Selling Price (GBP)"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    hint="Final unit price charged at checkout."
                  />
                  <Input
                    label="Compare-at / Original Price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.originalPrice}
                    onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                    placeholder="Optional"
                    hint="Set higher than selling price to display a discount."
                  />
                  <Input
                    label="Stock Quantity"
                    type="number"
                    min="0"
                    required
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    hint="Items with 10 or fewer units show low-stock alerts."
                  />
                  <Input
                    label="Package Weight (kg)"
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={form.weightKg}
                    onChange={(e) => setForm({ ...form, weightKg: e.target.value })}
                    hint="Used for fulfillment shipping labels."
                  />
                </div>
                <Input
                  label="Warranty Coverage"
                  value={form.warranty}
                  onChange={(e) => setForm({ ...form, warranty: e.target.value })}
                  placeholder="2 Years Warranty"
                />
              </div>

              <div className="space-y-3 lg:col-span-5">
                <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">
                  Live Price &amp; Inventory Summary
                </p>
                <div className="rounded-card border border-border bg-bg p-5 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-ink-muted">Customer Price</p>
                      <div className="mt-0.5 flex items-baseline gap-2">
                        <span className="text-2xl font-extrabold text-ink">
                          {formatCurrency(priceNum)}
                        </span>
                        {hasDiscount ? (
                          <span className="text-sm text-ink-muted line-through">
                            {formatCurrency(origNum)}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    {hasDiscount ? <Badge tone="brand">-{discountPct}%</Badge> : null}
                  </div>
                  <div className="grid grid-cols-2 gap-3 border-t border-border pt-3 text-xs">
                    <div>
                      <p className="text-ink-muted">Inventory Status</p>
                      <div className="mt-1">
                        <Badge
                          tone={stockNum === 0 ? "brand" : stockNum <= 10 ? "warning" : "success"}
                        >
                          {stockNum === 0
                            ? "Out of Stock"
                            : stockNum <= 10
                            ? `Low (${stockNum})`
                            : `In Stock (${stockNum})`}
                        </Badge>
                      </div>
                    </div>
                    <div>
                      <p className="text-ink-muted">Savings Shown</p>
                      <p className="mt-1 font-semibold text-ink">
                        {hasDiscount ? formatCurrency(origNum - priceNum) : "None"}
                      </p>
                    </div>
                    <div>
                      <p className="text-ink-muted">Weight</p>
                      <p className="mt-1 font-semibold text-ink">
                        {Number(form.weightKg) || 1} kg
                      </p>
                    </div>
                    <div>
                      <p className="text-ink-muted">Warranty</p>
                      <p className="mt-1 truncate font-semibold text-ink">
                        {form.warranty || "—"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {activeTab === "media" ? (
            <div className="space-y-5">
              <div className="rounded-card border border-border bg-surface/40 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wide text-ink">
                      Product Gallery ({form.images.length})
                    </h4>
                    <p className="text-[11px] text-ink-muted">
                      The first image is used as the primary card thumbnail across the storefront.
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {form.images.map((img, idx) => (
                    <div
                      key={`${img}-${idx}`}
                      className="overflow-hidden rounded-card border border-border bg-bg"
                    >
                      <div className="relative aspect-[4/3] w-full bg-surface">
                        <Image
                          src={img}
                          alt={`Product image ${idx + 1}`}
                          fill
                          sizes="180px"
                          className="object-cover"
                        />
                        {idx === 0 ? (
                          <span className="absolute left-2 top-2">
                            <Badge tone="brand">Primary</Badge>
                          </span>
                        ) : null}
                      </div>
                      <div className="flex items-center justify-between gap-1 px-2.5 py-2">
                        {idx === 0 ? (
                          <span className="text-[11px] font-medium text-ink-muted">Main image</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPrimaryImage(img)}
                            className="text-[11px] font-semibold text-brand hover:underline cursor-pointer"
                          >
                            Set Primary
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeGalleryImage(img)}
                          aria-label={`Remove image ${idx + 1}`}
                          className="inline-flex h-6 w-6 items-center justify-center rounded-btn text-ink-muted hover:bg-surface hover:text-brand cursor-pointer"
                        >
                          <FiTrash2 aria-hidden="true" className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                  <Input
                    label="Add Image URL or Local Path"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="/images/part-brake-pads.jpg"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="shrink-0"
                    onClick={() => {
                      addGalleryImage(newImageUrl);
                      setNewImageUrl("");
                    }}
                  >
                    <FiPlus aria-hidden="true" className="h-4 w-4" />
                    <span>Add Image</span>
                  </Button>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-ink">Quick Add from Studio Library</p>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {IMAGE_PRESETS.map((preset) => {
                      const inGallery = form.images.includes(preset.src);
                      return (
                        <button
                          key={preset.src}
                          type="button"
                          onClick={() =>
                            inGallery
                              ? setPrimaryImage(preset.src)
                              : addGalleryImage(preset.src)
                          }
                          className={cn(
                            "flex flex-col items-center gap-1 rounded-btn border p-1.5 text-center transition-colors cursor-pointer",
                            inGallery
                              ? "border-brand bg-brand-soft"
                              : "border-border bg-bg hover:border-border-strong"
                          )}
                        >
                          <div className="relative h-10 w-full overflow-hidden rounded-sm bg-surface">
                            <Image
                              src={preset.src}
                              alt={preset.label}
                              fill
                              sizes="90px"
                              className="object-cover"
                            />
                          </div>
                          <span className="w-full truncate text-[10px] font-medium text-ink-secondary">
                            {preset.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="rounded-card border border-border bg-surface/40 p-4">
                <Input
                  label="Feature / Banner Image Path"
                  value={form.featureImage}
                  onChange={(e) => setForm({ ...form, featureImage: e.target.value })}
                  placeholder="/images/part-brakes.jpg"
                  hint="Optional wide image used inside product detail highlight sections."
                />
              </div>
            </div>
          ) : null}

          {activeTab === "details" ? (
            <div className="space-y-5">
              {/* Variants */}
              <div className="rounded-card border border-border bg-surface/40 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wide text-ink">
                      Variants &amp; Finishes
                    </h4>
                    <p className="text-[11px] text-ink-muted">
                      Offer color, finish, or pack-size options with optional price adjustments.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        variants: [
                          ...prev.variants,
                          {
                            id: `opt-${prev.variants.length + 1}`,
                            label: "",
                            hex: "#111318",
                            priceDelta: 0,
                          },
                        ],
                      }))
                    }
                  >
                    <FiPlus aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Add Variant</span>
                  </Button>
                </div>
                <div className="space-y-2">
                  {form.variants.map((variant, idx) => (
                    <div
                      key={`${variant.id}-${idx}`}
                      className="grid gap-2 sm:grid-cols-12 sm:items-center rounded-btn border border-border bg-bg p-2.5"
                    >
                      <div className="sm:col-span-5">
                        <input
                          type="text"
                          value={variant.label}
                          onChange={(e) => {
                            const val = e.target.value;
                            setForm((prev) => {
                              const next = [...prev.variants];
                              next[idx] = { ...next[idx], label: val };
                              return { ...prev, variants: next };
                            });
                          }}
                          placeholder="e.g. Red Caliper Finish"
                          className="h-9.5 w-full rounded-input border border-border-strong bg-bg px-3 text-xs text-ink focus:border-brand focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-2 sm:col-span-3">
                        <input
                          type="color"
                          value={variant.hex || "#111318"}
                          onChange={(e) => {
                            const val = e.target.value;
                            setForm((prev) => {
                              const next = [...prev.variants];
                              next[idx] = { ...next[idx], hex: val };
                              return { ...prev, variants: next };
                            });
                          }}
                          aria-label="Variant color"
                          className="h-9.5 w-10 shrink-0 rounded-input border border-border bg-bg p-1 cursor-pointer"
                        />
                        <span className="font-mono text-[11px] text-ink-muted">{variant.hex}</span>
                      </div>
                      <div className="sm:col-span-3">
                        <input
                          type="number"
                          step="0.01"
                          value={variant.priceDelta ?? 0}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setForm((prev) => {
                              const next = [...prev.variants];
                              next[idx] = { ...next[idx], priceDelta: val };
                              return { ...prev, variants: next };
                            });
                          }}
                          placeholder="+0.00 GBP"
                          className="h-9.5 w-full rounded-input border border-border-strong bg-bg px-3 text-xs text-ink focus:border-brand focus:outline-none"
                        />
                      </div>
                      <div className="flex justify-end sm:col-span-1">
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              variants: prev.variants.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Remove variant"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-btn border border-border text-ink-muted hover:border-brand hover:text-brand cursor-pointer"
                        >
                          <FiTrash2 aria-hidden="true" className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Technical Specifications */}
              <div className="rounded-card border border-border bg-surface/40 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wide text-ink">
                      Technical Specifications
                    </h4>
                    <p className="text-[11px] text-ink-muted">
                      Key-value pairs displayed in the Specifications tab on the product page.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        specs: [...prev.specs, { label: "", value: "" }],
                      }))
                    }
                  >
                    <FiPlus aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Add Spec</span>
                  </Button>
                </div>
                {form.specs.length === 0 ? (
                  <p className="text-xs text-ink-muted">No specifications added yet.</p>
                ) : (
                  <div className="space-y-2">
                    {form.specs.map((spec, idx) => (
                      <div key={idx} className="grid gap-2 sm:grid-cols-12 sm:items-center">
                        <input
                          type="text"
                          value={spec.label}
                          onChange={(e) => {
                            const val = e.target.value;
                            setForm((prev) => {
                              const next = [...prev.specs];
                              next[idx] = { ...next[idx], label: val };
                              return { ...prev, specs: next };
                            });
                          }}
                          placeholder="Label (e.g. Rotor Diameter)"
                          className="h-9.5 rounded-input border border-border-strong bg-bg px-3 text-xs text-ink focus:border-brand focus:outline-none sm:col-span-5"
                        />
                        <input
                          type="text"
                          value={spec.value}
                          onChange={(e) => {
                            const val = e.target.value;
                            setForm((prev) => {
                              const next = [...prev.specs];
                              next[idx] = { ...next[idx], value: val };
                              return { ...prev, specs: next };
                            });
                          }}
                          placeholder="Value (e.g. 340 mm)"
                          className="h-9.5 rounded-input border border-border-strong bg-bg px-3 text-xs text-ink focus:border-brand focus:outline-none sm:col-span-6"
                        />
                        <div className="flex justify-end sm:col-span-1">
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                specs: prev.specs.filter((_, i) => i !== idx),
                              }))
                            }
                            aria-label="Remove spec"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-btn border border-border text-ink-muted hover:border-brand hover:text-brand cursor-pointer"
                          >
                            <FiTrash2 aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Vehicle Fitment */}
              <div className="rounded-card border border-border bg-surface/40 p-4 space-y-3">
                <div className="border-b border-border pb-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-ink">
                    Vehicle Fitment Compatibility
                  </h4>
                  <p className="text-[11px] text-ink-muted">
                    Customers can filter the catalog by Make, Model, and Year using these entries.
                  </p>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-12 sm:items-end">
                  <div className="sm:col-span-3">
                    <Select
                      label="Make"
                      value={fitMake}
                      onChange={(e) => {
                        const nextMake = e.target.value;
                        setFitMake(nextMake);
                        const found = VEHICLE_FITMENT_OPTIONS.find((m) => m.make === nextMake);
                        setFitModel(found?.models[0]?.model ?? "");
                      }}
                    >
                      {VEHICLE_FITMENT_OPTIONS.map((m) => (
                        <option key={m.make} value={m.make}>
                          {m.make}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="sm:col-span-3">
                    <Select
                      label="Model"
                      value={fitModel}
                      onChange={(e) => setFitModel(e.target.value)}
                    >
                      {availableModels.map((m) => (
                        <option key={m.model} value={m.model}>
                          {m.model}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="sm:col-span-4">
                    <Input
                      label="Years (comma-separated)"
                      value={fitYearsInput}
                      onChange={(e) => setFitYearsInput(e.target.value)}
                      placeholder="2019, 2020, 2021"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Button type="button" variant="outline" className="w-full" onClick={handleAddFitment}>
                      <FiPlus aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>Add</span>
                    </Button>
                  </div>
                </div>

                {form.fitment.length === 0 ? (
                  <p className="text-xs text-ink-muted">
                    No vehicle-specific fitment rules set (universal or not yet assigned).
                  </p>
                ) : (
                  <div className="space-y-2">
                    {form.fitment.map((f, idx) => (
                      <div
                        key={`${f.make}-${f.model}-${idx}`}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-btn border border-border bg-bg px-3 py-2 text-xs"
                      >
                        <div>
                          <span className="font-bold text-ink">
                            {f.make} {f.model}
                          </span>
                          <span className="ml-2 text-ink-muted">
                            {f.years.length > 0 ? f.years.join(", ") : "All years"}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              fitment: prev.fitment.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label={`Remove fitment ${f.make} ${f.model}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-btn text-ink-muted hover:text-brand cursor-pointer"
                        >
                          <FiTrash2 aria-hidden="true" className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </form>
      </Modal>
    </div>
  );
}
