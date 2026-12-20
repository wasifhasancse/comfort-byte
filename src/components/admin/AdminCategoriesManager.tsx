"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { FiEdit2, FiGrid, FiPlus, FiRefreshCw, FiTrash2 } from "react-icons/fi";
import type { Category } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { Tooltip } from "@/components/ui/Tooltip";
import { useStore } from "@/components/providers/StoreProvider";

function toSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const EMPTY_FORM = {
  existingSlug: "",
  name: "",
  slug: "",
  slugTouched: false,
  description: "",
  image: "/images/part-brakes.jpg",
  featured: true,
  sortOrder: "0",
  productCount: 0,
};

const IMAGE_PRESETS = [
  { src: "/images/part-brakes.jpg", label: "Brakes" },
  { src: "/images/part-brake-pads.jpg", label: "Brake Pads" },
  { src: "/images/part-headlight.jpg", label: "Headlight" },
  { src: "/images/part-taillight.jpg", label: "Tail Light" },
  { src: "/images/part-filters.jpg", label: "Oil Filters" },
  { src: "/images/part-air-filter.jpg", label: "Air Filter" },
  { src: "/images/part-engine.jpg", label: "Engine" },
  { src: "/images/part-suspension.jpg", label: "Suspension" },
  { src: "/images/part-belts.jpg", label: "Belts & Drive" },
  { src: "/images/part-oil.jpg", label: "Engine Oil" },
];

export function AdminCategoriesManager() {
  const { notify } = useStore();
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8;
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/categories", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { items: Category[] };
        setItems(data.items);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const openCreate = () => {
    setForm({ ...EMPTY_FORM, sortOrder: String(items.length + 1) });
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setForm({
      existingSlug: cat.slug,
      name: cat.name,
      slug: cat.slug,
      slugTouched: true,
      description: cat.description,
      image: cat.image,
      featured: cat.featured,
      sortOrder: String(cat.sortOrder ?? 0),
      productCount: cat.productCount ?? 0,
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const computedSlug = toSlug(form.slug || trimmedName);
    if (!trimmedName || !computedSlug) {
      setError("Please enter a category name and valid URL slug.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const isEdit = Boolean(form.existingSlug);
      const url = isEdit
        ? `/api/admin/categories/${encodeURIComponent(form.existingSlug)}`
        : "/api/admin/categories";
      const res = await fetch(url, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          slug: computedSlug,
          description: form.description.trim(),
          image: form.image.trim() || "/images/part-brakes.jpg",
          featured: form.featured,
          sortOrder: Number(form.sortOrder) || 0,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to save category.");
        return;
      }
      setModalOpen(false);
      notify(isEdit ? "Category updated." : "Category created.");
      await load();
    } catch {
      setError("Network error while saving category.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (slug: string, name: string) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    const res = await fetch(`/api/admin/categories/${encodeURIComponent(slug)}`, {
      method: "DELETE",
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      notify(data.error ?? "Unable to delete category.", "error");
      return;
    }
    notify(`Deleted category "${name}".`, "info");
    await load();
  };

  const previewSlug = toSlug(form.slug || form.name) || "category-slug";
  const previewImage = form.image.trim() || "/images/part-brakes.jpg";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="page-title font-extrabold text-ink">Categories</h1>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Add, reorder, feature, and manage storefront product categories.
          </p>
        </div>
        <Button onClick={openCreate}>
          <FiPlus aria-hidden="true" className="h-4 w-4" />
          <span>Add Category</span>
        </Button>
      </div>

      <Card padding="none" className="overflow-hidden">
        {loading ? (
          <TableSkeleton rows={5} cols={7} />
        ) : items.length === 0 ? (
          <div className="p-5">
            <EmptyState
              compact
              icon={<FiGrid className="h-5 w-5" />}
              title="No categories yet"
              description="Create your first category to organize storefront parts and navigation."
            >
              <Button size="sm" onClick={openCreate}>Add Category</Button>
            </EmptyState>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface text-xs text-ink-muted">
                <tr>
                  <th className="px-4 py-3 w-12">#</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Slug</th>
                  <th className="px-4 py-3">Products</th>
                  <th className="px-4 py-3">Homepage</th>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items
                  .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
                  .map((cat, idx) => (
                  <tr key={cat.slug} className="hover:bg-surface/40">
                    <td className="px-4 py-3 font-mono text-xs text-ink-muted">
                      {(page - 1) * PAGE_SIZE + idx + 1}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-12 shrink-0 overflow-hidden rounded-btn border border-border bg-surface">
                          <Image src={cat.image} alt={cat.name} fill sizes="48px" className="object-cover" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-ink">{cat.name}</p>
                          <p className="max-w-xs truncate text-xs text-ink-muted">
                            {cat.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-ink-secondary">{cat.slug}</td>
                    <td className="px-4 py-3">
                      <Badge tone="neutral">{cat.productCount ?? 0}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={cat.featured ? "success" : "neutral"}>
                        {cat.featured ? "Featured" : "Standard"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">{cat.sortOrder ?? 0}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Tooltip label="Edit category">
                          <button
                            type="button"
                            onClick={() => openEdit(cat)}
                            aria-label={`Edit ${cat.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-btn border border-border text-ink-secondary hover:border-ink hover:text-ink cursor-pointer"
                          >
                            <FiEdit2 aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                        </Tooltip>
                        <Tooltip label="Delete category" align="end">
                          <button
                            type="button"
                            onClick={() => void handleDelete(cat.slug, cat.name)}
                            aria-label={`Delete ${cat.name}`}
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
              total={items.length}
              onPageChange={setPage}
            />
          </div>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.existingSlug ? "Edit Category" : "Add New Category"}
        description="Configure storefront identity, URL route, display priority, and preview card thumbnail."
        icon={<FiGrid className="h-4 w-4" />}
        maxWidth="xl"
        footer={
          <>
            <p className="text-[11px] text-ink-muted">
              Route preview: <span className="font-mono text-ink-secondary">/categories/{previewSlug}</span>
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" form="category-modal-form" disabled={saving}>
                {saving ? "Saving..." : form.existingSlug ? "Update Category" : "Create Category"}
              </Button>
            </div>
          </>
        }
      >
        <form id="category-modal-form" onSubmit={handleSave} className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <div className="rounded-card border border-border bg-surface/40 p-4 space-y-4">
              <div className="border-b border-border pb-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wide text-ink">
                  Basic Information
                </h4>
                <p className="text-[11px] text-ink-muted">
                  Name and description displayed on category tiles and SEO headers.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Category Name"
                  required
                  value={form.name}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      name: nextName,
                      slug: prev.slugTouched ? prev.slug : toSlug(nextName),
                    }));
                  }}
                  placeholder="Cooling Systems"
                  hint="Shown in top menu, filters, and homepage tiles."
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
                      placeholder="cooling-systems"
                    />
                    <Tooltip label="Regenerate slug from name" align="end">
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            slug: toSlug(prev.name),
                            slugTouched: false,
                          }))
                        }
                        aria-label="Regenerate slug from name"
                        className="inline-flex h-10.5 w-10.5 shrink-0 items-center justify-center rounded-input border border-border-strong bg-bg text-ink-secondary hover:border-ink hover:text-ink cursor-pointer"
                      >
                        <FiRefreshCw aria-hidden="true" className="h-4 w-4" />
                      </button>
                    </Tooltip>
                  </div>
                  <p className="text-[11px] text-ink-muted">
                    Lowercase letters, numbers, and hyphens only.
                  </p>
                </div>
              </div>
              <Textarea
                label="Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Radiators, water pumps, thermostats, and silicone coolant hoses."
                hint="Keep concise (1–2 sentences) for category header banners."
              />
            </div>

            <div className="rounded-card border border-border bg-surface/40 p-4 space-y-4">
              <div className="border-b border-border pb-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wide text-ink">
                  Media &amp; Visibility
                </h4>
                <p className="text-[11px] text-ink-muted">
                  Choose a studio image preset or paste a direct image URL.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <Input
                    label="Image Path or URL"
                    required
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="/images/part-brakes.jpg"
                    hint="Square or 4:3 images fit category cards best."
                  />
                </div>
                <Input
                  label="Display Order"
                  type="number"
                  min="0"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                  hint="Lower numbers appear first."
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-ink">Studio Image Presets</p>
                <div className="grid grid-cols-5 gap-2">
                  {IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.src}
                      type="button"
                      onClick={() => setForm({ ...form, image: preset.src })}
                      className={`group flex flex-col items-center gap-1 rounded-btn border p-1.5 text-center transition-colors cursor-pointer ${
                        form.image === preset.src
                          ? "border-brand bg-brand-soft"
                          : "border-border bg-bg hover:border-border-strong"
                      }`}
                    >
                      <div className="relative h-10 w-full overflow-hidden rounded-sm bg-surface">
                        <Image
                          src={preset.src}
                          alt={preset.label}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>
                      <span className="w-full truncate text-[10px] font-medium text-ink-secondary">
                        {preset.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-start gap-2.5 rounded-card border border-border bg-bg p-3 text-sm text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="mt-0.5 h-4 w-4 accent-brand"
                />
                <span className="space-y-0.5">
                  <span className="block text-xs font-semibold text-ink">
                    Feature on homepage &ldquo;Shop by Category&rdquo; grid
                  </span>
                  <span className="block text-[11px] text-ink-muted">
                    When disabled, the category remains accessible via /categories and filters.
                  </span>
                </span>
              </label>
            </div>

            {error ? (
              <div className="rounded-input border border-brand-border bg-brand-soft px-3.5 py-2.5 text-xs font-medium text-brand">
                {error}
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">
              Storefront Card Preview
            </p>
            <div className="overflow-hidden rounded-card border border-border bg-bg">
              <div className="relative aspect-[4/3] w-full bg-surface">
                <Image
                  src={previewImage}
                  alt={form.name || "Category preview"}
                  fill
                  sizes="280px"
                  className="object-cover"
                />
              </div>
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h5 className="truncate text-sm font-bold text-ink">
                    {form.name.trim() || "Category Name"}
                  </h5>
                  <Badge tone={form.featured ? "success" : "neutral"}>
                    {form.featured ? "Featured" : "Standard"}
                  </Badge>
                </div>
                <p className="line-clamp-3 text-xs leading-relaxed text-ink-secondary">
                  {form.description.trim() || "Category description will appear beneath the title on storefront category listings."}
                </p>
                <div className="flex items-center justify-between border-t border-border pt-2.5 text-[11px] text-ink-muted">
                  <span>Order #{Number(form.sortOrder) || 0}</span>
                  <span>{form.productCount} products</span>
                </div>
              </div>
            </div>
            <div className="rounded-card border border-border bg-surface p-3.5 space-y-1 text-[11px] text-ink-muted">
              <p className="font-semibold text-ink">Checklist</p>
              <p>Use clear automotive system names (1–3 words).</p>
              <p>Renaming a slug updates its route; existing product links remain assigned when edited from this panel.</p>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
