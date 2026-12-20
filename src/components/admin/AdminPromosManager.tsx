"use client";

import React, { useCallback, useEffect, useState } from "react";
import { FiEdit2, FiPlus, FiTag, FiTrash2 } from "react-icons/fi";
import type { Category, PromoCode } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { Tooltip } from "@/components/ui/Tooltip";
import { useStore } from "@/components/providers/StoreProvider";

const EMPTY_PROMO = {
  isEdit: false,
  code: "",
  label: "",
  description: "",
  type: "percent" as "percent" | "fixed",
  value: "10",
  minOrder: "50",
  categorySlug: "",
  active: true,
};

export function AdminPromosManager() {
  const { notify } = useStore();
  const [items, setItems] = useState<PromoCode[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_PROMO);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        fetch("/api/admin/promos", { cache: "no-store" }),
        fetch("/api/admin/categories", { cache: "no-store" }),
      ]);
      if (pRes.ok) {
        const data = (await pRes.json()) as { items: PromoCode[] };
        setItems(data.items);
      }
      if (cRes.ok) {
        const cData = (await cRes.json()) as { items: Category[] };
        setCategories(cData.items);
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
    setForm(EMPTY_PROMO);
    setError(null);
    setOpen(true);
  };

  const openEdit = (promo: PromoCode) => {
    setForm({
      isEdit: true,
      code: promo.code,
      label: promo.label,
      description: promo.description ?? "",
      type: promo.type,
      value: String(promo.value),
      minOrder: String(promo.minOrder),
      categorySlug: promo.categorySlug ?? "",
      active: promo.active !== false,
    });
    setError(null);
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedCode = form.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    const valueNum = Number(form.value);
    if (!cleanedCode || !form.label.trim()) {
      setError("Promo code and display label are required.");
      return;
    }
    if (!Number.isFinite(valueNum) || valueNum <= 0) {
      setError("Enter a discount value greater than 0.");
      return;
    }
    if (form.type === "percent" && valueNum > 95) {
      setError("Percentage discounts cannot exceed 95%.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/promos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: cleanedCode,
          label: form.label.trim(),
          description: form.description.trim(),
          type: form.type,
          value: valueNum,
          minOrder: Math.max(0, Number(form.minOrder) || 0),
          categorySlug: form.categorySlug || null,
          active: form.active,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to save promo code.");
        return;
      }
      setOpen(false);
      notify(form.isEdit ? `Updated ${cleanedCode}.` : `Created ${cleanedCode}.`);
      await load();
    } catch {
      setError("Network error while saving promo code.");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (promo: PromoCode) => {
    await fetch("/api/admin/promos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...promo, active: !promo.active }),
    });
    notify(`Updated ${promo.code}.`, "info");
    await load();
  };

  const handleDelete = async (code: string) => {
    if (!window.confirm(`Delete promo code "${code}"?`)) return;
    await fetch(`/api/admin/promos/${encodeURIComponent(code)}`, { method: "DELETE" });
    notify(`Deleted ${code}.`, "info");
    await load();
  };

  const selectedCatName = categories.find((c) => c.slug === form.categorySlug)?.name;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="page-title font-extrabold text-ink">Promo Codes &amp; Deals</h1>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Create voucher codes validated server-side during cart and checkout.
          </p>
        </div>
        <Button onClick={openCreate}>
          <FiPlus aria-hidden="true" className="h-4 w-4" />
          <span>Add Promo Code</span>
        </Button>
      </div>

      <Card padding="none" className="overflow-hidden">
        {loading ? (
          <TableSkeleton rows={4} cols={7} />
        ) : items.length === 0 ? (
          <div className="p-5">
            <EmptyState
              compact
              icon={<FiTag className="h-5 w-5" />}
              title="No promo codes yet"
              description="Create a percentage or fixed-amount voucher to promote seasonal campaigns."
            >
              <Button size="sm" onClick={openCreate}>Add Promo Code</Button>
            </EmptyState>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface text-xs text-ink-muted">
                <tr>
                  <th className="px-4 py-3 w-12">#</th>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Label</th>
                  <th className="px-4 py-3">Discount</th>
                  <th className="px-4 py-3">Min Order</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((p, idx) => (
                  <tr key={p.code} className="hover:bg-surface/40">
                    <td className="px-4 py-3 font-mono text-xs text-ink-muted">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-ink">{p.code}</td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-semibold text-ink">{p.label}</p>
                      {p.categorySlug ? (
                        <p className="text-ink-muted">Category: {p.categorySlug}</p>
                      ) : (
                        <p className="text-ink-muted">All categories</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-brand">
                      {p.type === "percent" ? `${p.value}%` : `£${p.value}`}
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">£{p.minOrder}</td>
                    <td className="px-4 py-3">
                      <Badge tone={p.active ? "success" : "neutral"}>
                        {p.active ? "Active" : "Paused"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button variant="outline" size="sm" onClick={() => void toggleActive(p)}>
                          {p.active ? "Pause" : "Activate"}
                        </Button>
                        <Tooltip label="Edit promo code">
                          <button
                            type="button"
                            aria-label={`Edit ${p.code}`}
                            onClick={() => openEdit(p)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-btn border border-border text-ink-secondary hover:border-ink hover:text-ink cursor-pointer"
                          >
                            <FiEdit2 aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                        </Tooltip>
                        <Tooltip label="Delete promo code" align="end">
                          <button
                            type="button"
                            aria-label={`Delete ${p.code}`}
                            onClick={() => void handleDelete(p.code)}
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
        title={form.isEdit ? `Edit Promo Code: ${form.code}` : "Create Promo Code"}
        description="Configure discount rules, eligibility thresholds, category targeting, and live checkout status."
        icon={<FiTag className="h-4 w-4" />}
        maxWidth="xl"
        footer={
          <>
            <p className="text-[11px] text-ink-muted">
              Validated server-side during cart and order placement.
            </p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" form="promo-modal-form" disabled={saving}>
                {saving ? "Saving..." : form.isEdit ? "Update Code" : "Create Code"}
              </Button>
            </div>
          </>
        }
      >
        <form id="promo-modal-form" onSubmit={handleSave} className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <div className="rounded-card border border-border bg-surface/40 p-4 space-y-4">
              <div className="border-b border-border pb-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wide text-ink">
                  Code &amp; Discount Rules
                </h4>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Voucher Code"
                  required
                  disabled={form.isEdit}
                  value={form.code}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""),
                    })
                  }
                  placeholder="SUMMER15"
                  hint="Uppercase letters, digits, hyphens, or underscores."
                />
                <Input
                  label="Display Label"
                  required
                  value={form.label}
                  onChange={(e) => setForm({ ...form, label: e.target.value })}
                  placeholder="15% Off Orders Over £100"
                  hint="Shown to shoppers in the Deals page and cart."
                />
                <Select
                  label="Discount Type"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as "percent" | "fixed" })}
                >
                  <option value="percent">Percent (%)</option>
                  <option value="fixed">Fixed Amount (GBP)</option>
                </Select>
                <Input
                  label={form.type === "percent" ? "Discount Percentage (%)" : "Discount Amount (GBP)"}
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={form.type === "percent" ? "95" : undefined}
                  required
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: e.target.value })}
                />
                <Input
                  label="Minimum Order Subtotal (GBP)"
                  type="number"
                  step="1"
                  min="0"
                  value={form.minOrder}
                  onChange={(e) => setForm({ ...form, minOrder: e.target.value })}
                  hint="Set 0 for no minimum spend requirement."
                />
                <Select
                  label="Restrict to Category"
                  value={form.categorySlug}
                  onChange={(e) => setForm({ ...form, categorySlug: e.target.value })}
                  hint="Leave blank to apply store-wide."
                >
                  <option value="">All Categories (Store-wide)</option>
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>
              <Textarea
                label="Terms &amp; Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Valid on qualifying orders. Cannot be combined with other codes."
              />
              <label className="flex items-start gap-2.5 rounded-card border border-border bg-bg p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="mt-0.5 h-4 w-4 accent-brand"
                />
                <span>
                  <span className="block text-xs font-semibold text-ink">Active at checkout</span>
                  <span className="block text-[11px] text-ink-muted">
                    Pause this code at any time without deleting its history.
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
              Voucher Ticket Preview
            </p>
            <div className="rounded-card border border-dashed border-border-strong bg-bg p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Badge tone={form.active ? "success" : "neutral"}>
                  {form.active ? "Active" : "Paused"}
                </Badge>
                <span className="text-lg font-extrabold text-brand">
                  {form.type === "percent" ? `${form.value || 0}% OFF` : `£${form.value || 0} OFF`}
                </span>
              </div>
              <div className="rounded-input border border-border bg-surface px-3 py-2 text-center font-mono text-sm font-bold tracking-wider text-ink">
                {form.code.trim() || "PROMOCODE"}
              </div>
              <p className="text-xs font-semibold text-ink">
                {form.label.trim() || "Voucher Offer Label"}
              </p>
              <p className="text-[11px] leading-relaxed text-ink-secondary">
                {form.description.trim() || "Short offer terms appear on the storefront Deals page."}
              </p>
              <div className="border-t border-border pt-2.5 text-[11px] text-ink-muted space-y-1">
                <p>Min order: £{Number(form.minOrder) || 0}</p>
                <p>Scope: {selectedCatName ?? "All categories"}</p>
              </div>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
