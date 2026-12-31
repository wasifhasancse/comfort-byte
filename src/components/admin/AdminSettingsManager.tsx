"use client";

import React, { useEffect, useState } from "react";
import type { StoreSettings } from "@/types";
import { normalizePhoneNumber, validatePhoneNumber } from "@/lib/validation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { useStore } from "@/components/providers/StoreProvider";

export function AdminSettingsManager() {
  const { notify } = useStore();
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const res = await fetch("/api/admin/settings", { cache: "no-store" });
      if (res.ok && !cancelled) {
        const data = (await res.json()) as { settings: StoreSettings };
        setSettings(data.settings);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!settings) {
    return (
      <div className="w-full space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-52 rounded-btn" />
          <Skeleton className="h-4 w-80 rounded-btn" />
        </div>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const pErr = validatePhoneNumber(settings.phone, {
      required: true,
      label: "Support phone number",
    });
    setPhoneError(pErr);
    if (pErr) {
      notify(pErr, "error");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...settings,
          phone: normalizePhoneNumber(settings.phone),
        }),
      });
      if (!res.ok) {
        notify("Failed to save settings.", "error");
        return;
      }
      notify("Store settings saved to Neon Postgres.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="w-full space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-5">
        <div>
          <h1 className="page-title font-extrabold text-ink">Store Settings</h1>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Configure shipping thresholds, rates, tax rules, and storefront contact information.
          </p>
        </div>
        <Button type="submit" size="md" pill disabled={saving} className="shrink-0">
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        <Card padding="lg" className="xl:col-span-7 space-y-4">
          <div className="border-b border-border pb-3">
            <h2 className="text-base font-bold text-ink">Store Identity &amp; Contact</h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Displayed in top bar, footer, contact page, and customer receipts.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Store Name"
              value={settings.name}
              onChange={(e) => setSettings({ ...settings, name: e.target.value })}
            />
            <Input
              label="Tagline"
              value={settings.tagline}
              onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
            />
            <Input
              label="Support Phone"
              required
              value={settings.phone}
              onChange={(e) => {
                setSettings({ ...settings, phone: e.target.value });
                setPhoneError(null);
              }}
              onBlur={() =>
                setPhoneError(
                  validatePhoneNumber(settings.phone, {
                    required: true,
                    label: "Support phone number",
                  })
                )
              }
              error={phoneError ?? undefined}
            />
            <Input
              label="Support Email"
              value={settings.email}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
            />
            <Input
              label="City"
              value={settings.city}
              onChange={(e) => setSettings({ ...settings, city: e.target.value })}
            />
            <Input
              label="Operating Hours"
              value={settings.hours}
              onChange={(e) => setSettings({ ...settings, hours: e.target.value })}
            />
          </div>
          <Input
            label="Warehouse Address"
            value={settings.address}
            onChange={(e) => setSettings({ ...settings, address: e.target.value })}
          />
        </Card>

        <Card padding="lg" className="xl:col-span-5 space-y-4">
          <div className="border-b border-border pb-3">
            <h2 className="text-base font-bold text-ink">Shipping &amp; Tax Rates</h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Applied server-side during cart validation and checkout orders.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
            <Input
              label="Free Shipping Threshold (GBP)"
              type="number"
              step="0.01"
              min="0"
              value={settings.freeShippingThreshold}
              onChange={(e) =>
                setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })
              }
            />
            <Input
              label="Standard Shipping Cost (GBP)"
              type="number"
              step="0.01"
              min="0"
              value={settings.standardShippingCost}
              onChange={(e) =>
                setSettings({ ...settings, standardShippingCost: Number(e.target.value) })
              }
            />
            <Input
              label="Express Shipping Cost (GBP)"
              type="number"
              step="0.01"
              min="0"
              value={settings.expressShippingCost}
              onChange={(e) =>
                setSettings({ ...settings, expressShippingCost: Number(e.target.value) })
              }
            />
            <Input
              label="Additional Tax Rate (0.00 = VAT included)"
              type="number"
              step="0.01"
              min="0"
              max="0.5"
              value={settings.taxRate}
              onChange={(e) =>
                setSettings({ ...settings, taxRate: Number(e.target.value) })
              }
            />
          </div>
        </Card>
      </div>
    </form>
  );
}
