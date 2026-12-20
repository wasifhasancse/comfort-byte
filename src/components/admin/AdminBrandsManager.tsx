"use client";

import React, { useCallback, useEffect, useState } from "react";
import { FiAward, FiEdit2, FiPlus, FiRefreshCw, FiTrash2 } from "react-icons/fi";
import type { Brand } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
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

const EMPTY_BRAND = {
  existingSlug: "",
  name: "",
  slug: "",
  slugTouched: false,
  country: "",
  founded: "1990",
  specialty: "",
  description: "",
  productCount: 0,
};

export function AdminBrandsManager() {
  const { notify } = useStore();
  const [items, setItems] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_BRAND);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/brands", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { items: Brand[] };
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const computedSlug = toSlug(form.slug || trimmedName);
    if (!trimmedName || !computedSlug) {
      setError("Brand name and valid URL slug are required.");
      return;
    }

    setSaving(true);
    setError(null);
    const isEdit = Boolean(form.existingSlug);
    const res = await fetch(
      isEdit ? `/api/admin/brands/${encodeURIComponent(form.existingSlug)}` : "/api/admin/brands",
      {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          slug: computedSlug,
          country: form.country.trim(),
          founded: Number(form.founded) || 2000,
          specialty: form.specialty.trim(),
          description: form.description.trim(),
        }),
      }
    );
    const data = (await res.json()) as { error?: string };
    setSaving(false);
    if (!res.ok) {
      setError(data.error ?? "Failed to save brand.");
      return;
    }
    setOpen(false);
    notify(isEdit ? "Brand updated." : "Brand created.");
    await load();
  };

  const handleDelete = async (slug: string, name: string) => {
    if (!window.confirm(`Delete brand "${name}"?`)) return;
    const res = await fetch(`/api/admin/brands/${encodeURIComponent(slug)}`, { method: "DELETE" });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      notify(data.error ?? "Cannot delete brand.", "error");
      return;
    }
    notify(`Deleted brand "${name}".`, "info");
    await load();
  };

  const previewSlug = toSlug(form.slug || form.name) || "brand-slug";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="page-title font-extrabold text-ink">Brands</h1>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Manage OEM and aftermarket manufacturers listed across the store.
          </p>
        </div>
        <Button
          onClick={() => {
            setForm(EMPTY_BRAND);
            setError(null);
            setOpen(true);
          }}
        >
          <FiPlus aria-hidden="true" className="h-4 w-4" />
          <span>Add Brand</span>
        </Button>
      </div>

      <Card padding="none" className="overflow-hidden">
        {loading ? (
          <TableSkeleton rows={5} cols={6} />
        ) : items.length === 0 ? (
          <div className="p-5">
            <EmptyState
              compact
              icon={<FiAward className="h-5 w-5" />}
              title="No brands added yet"
              description="Add OEM and aftermarket manufacturers so products can be grouped and filtered by brand."
            >
              <Button
                size="sm"
                onClick={() => {
                  setForm(EMPTY_BRAND);
                  setError(null);
                  setOpen(true);
                }}
              >
                Add Brand
              </Button>
            </EmptyState>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface text-xs text-ink-muted">
                <tr>
                  <th className="px-4 py-3 w-12">#</th>
                  <th className="px-4 py-3">Brand</th>
                  <th className="px-4 py-3">Country</th>
                  <th className="px-4 py-3">Specialty</th>
                  <th className="px-4 py-3">Products</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((b, idx) => (
                  <tr key={b.slug} className="hover:bg-surface/40">
                    <td className="px-4 py-3 font-mono text-xs text-ink-muted">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{b.name}</p>
                      <p className="font-mono text-[11px] text-ink-muted">{b.slug}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">
                      {b.country} · {b.founded}
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">{b.specialty}</td>
                    <td className="px-4 py-3">
                      <Badge tone="neutral">{b.productCount ?? 0}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <Tooltip label="Edit brand">
                          <button
                            type="button"
                            aria-label={`Edit ${b.name}`}
                            onClick={() => {
                              setForm({
                                existingSlug: b.slug,
                                name: b.name,
                                slug: b.slug,
                                slugTouched: true,
                                country: b.country,
                                founded: String(b.founded),
                                specialty: b.specialty,
                                description: b.description,
                                productCount: b.productCount ?? 0,
                              });
                              setError(null);
                              setOpen(true);
                            }}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-btn border border-border text-ink-secondary hover:border-ink hover:text-ink cursor-pointer"
                          >
                            <FiEdit2 aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                        </Tooltip>
                        <Tooltip label="Delete brand" align="end">
                          <button
                            type="button"
                            aria-label={`Delete ${b.name}`}
                            onClick={() => void handleDelete(b.slug, b.name)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-btn border border-border text-ink-secondary hover:text-brand hover:border-brand cursor-pointer"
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
          </div>
        )}
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={form.existingSlug ? "Edit Brand" : "Add New Brand"}
        description="Maintain manufacturer origin, founding year, engineering specialty, and storefront summary."
        icon={<FiAward className="h-4 w-4" />}
        maxWidth="xl"
        footer={
          <>
            <p className="text-[11px] text-ink-muted">
              Route preview: <span className="font-mono text-ink-secondary">/brands/{previewSlug}</span>
            </p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" form="brand-modal-form" disabled={saving}>
                {saving ? "Saving..." : form.existingSlug ? "Update Brand" : "Create Brand"}
              </Button>
            </div>
          </>
        }
      >
        <form id="brand-modal-form" onSubmit={handleSave} className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <div className="rounded-card border border-border bg-surface/40 p-4 space-y-4">
              <div className="border-b border-border pb-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wide text-ink">
                  Manufacturer Details
                </h4>
                <p className="text-[11px] text-ink-muted">
                  Core identity displayed in the brand directory and product specifications.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Brand Name"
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
                  placeholder="Brembo"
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
                      placeholder="brembo"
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
                  <p className="text-[11px] text-ink-muted">Used in /brands/{previewSlug}.</p>
                </div>
                <Input
                  label="Country of Origin"
                  required
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  placeholder="Italy"
                />
                <Input
                  label="Founded Year"
                  type="number"
                  min="1850"
                  max="2100"
                  value={form.founded}
                  onChange={(e) => setForm({ ...form, founded: e.target.value })}
                  placeholder="1961"
                />
              </div>
              <Input
                label="Primary Specialty"
                value={form.specialty}
                onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                placeholder="Performance Braking Systems & Calipers"
                hint="Shown as the tagline on brand cards and filters."
              />
              <Textarea
                label="Overview Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Short summary of the manufacturer's OEM heritage and product focus."
              />
            </div>

            {error ? (
              <div className="rounded-input border border-brand-border bg-brand-soft px-3.5 py-2.5 text-xs font-medium text-brand">
                {error}
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">
              Brand Card Preview
            </p>
            <div className="rounded-card border border-border bg-bg p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h5 className="text-lg font-extrabold tracking-tight text-ink">
                    {form.name.trim() || "Brand Name"}
                  </h5>
                  <p className="text-xs text-ink-muted">
                    {form.country.trim() || "Country"} · Est. {form.founded || "2000"}
                  </p>
                </div>
                <Badge tone="neutral">{form.productCount} parts</Badge>
              </div>
              <p className="text-xs font-semibold text-brand">
                {form.specialty.trim() || "Specialty"}
              </p>
              <p className="text-xs leading-relaxed text-ink-secondary">
                {form.description.trim() || "Manufacturer overview appears on the brand directory and dedicated brand page."}
              </p>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
