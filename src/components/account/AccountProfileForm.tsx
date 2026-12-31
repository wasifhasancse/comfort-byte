"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FiArrowRight, FiPlus, FiSave, FiTrash2, FiTruck, FiUser } from "react-icons/fi";
import type { PublicUser, SavedVehicleItem } from "@/types";
import { VEHICLE_FITMENT_OPTIONS } from "@/lib/catalog";
import { formatDate } from "@/lib/format";
import { normalizePhoneNumber, validatePhoneNumber, validatePostalCode } from "@/lib/validation";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { useStore } from "@/components/providers/StoreProvider";

export function AccountProfileForm() {
  const { user, authLoading, setUser, setVehicle, notify } = useStore();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [defaultCity, setDefaultCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("");
  const [saving, setSaving] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [postalError, setPostalError] = useState<string | null>(null);

  const [newMake, setNewMake] = useState("");
  const [newModel, setNewModel] = useState("");
  const [newYear, setNewYear] = useState("");
  const [savingVehicles, setSavingVehicles] = useState(false);

  if (authLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <EmptyState
        icon={<FiUser className="h-6 w-6" />}
        title="Sign in to edit your profile"
        description="Save your shipping address, phone number, and garage vehicles for faster checkout."
      >
        <div className="flex flex-wrap justify-center gap-3">
          <ButtonLink href="/auth/login" pill>Sign In</ButtonLink>
          <ButtonLink href="/auth/register" variant="outline" pill>
            Create Account
          </ButtonLink>
        </div>
      </EmptyState>
    );
  }

  const effectiveName = name || user.name || "";
  const effectivePhone = phone || user.phone || "";
  const effectiveStreet = street || user.street || "";
  const effectiveCity = defaultCity || user.defaultCity || "";
  const effectivePostal = postalCode || user.postalCode || "";
  const effectiveCountry = country || user.country || "United Kingdom";

  const selectedMake = VEHICLE_FITMENT_OPTIONS.find((m) => m.make === newMake);
  const models = selectedMake?.models ?? [];
  const selectedModel = models.find((m) => m.model === newModel);
  const years = selectedModel?.years ?? [];

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const pErr = validatePhoneNumber(effectivePhone, { required: false });
    const postErr = effectivePostal.trim()
      ? validatePostalCode(effectivePostal, effectiveCountry)
      : null;
    setPhoneError(pErr);
    setPostalError(postErr);
    if (pErr || postErr) {
      notify(pErr ?? postErr ?? "Please fix form errors.", "error");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: effectiveName,
          phone: effectivePhone ? normalizePhoneNumber(effectivePhone) : "",
          street: effectiveStreet,
          defaultCity: effectiveCity,
          postalCode: effectivePostal,
          country: effectiveCountry,
        }),
      });
      const data = (await res.json()) as { user?: PublicUser; error?: string };
      if (!res.ok || !data.user) {
        notify(data.error ?? "Failed to update profile.", "error");
        return;
      }
      setUser(data.user);
      setName("");
      setPhone("");
      setStreet("");
      setDefaultCity("");
      setPostalCode("");
      setCountry("");
      notify("Profile and address saved.");
    } catch {
      notify("Network error while saving profile.", "error");
    } finally {
      setSaving(false);
    }
  };

  const persistVehicles = async (nextVehicles: SavedVehicleItem[], msg: string) => {
    setSavingVehicles(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ savedVehicles: nextVehicles }),
      });
      const data = (await res.json()) as { user?: PublicUser; error?: string };
      if (!res.ok || !data.user) {
        notify(data.error ?? "Unable to update garage.", "error");
        return;
      }
      setUser(data.user);
      notify(msg);
    } finally {
      setSavingVehicles(false);
    }
  };

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMake || !newModel || !newYear) return;
    const entry: SavedVehicleItem = {
      make: newMake,
      model: newModel,
      year: Number(newYear),
    };
    const exists = user.savedVehicles.some(
      (v) => v.make === entry.make && v.model === entry.model && v.year === entry.year
    );
    if (exists) {
      notify("This vehicle is already saved in your garage.", "info");
      return;
    }
    const next = [...user.savedVehicles, entry];
    setNewMake("");
    setNewModel("");
    setNewYear("");
    setVehicle(entry);
    await persistVehicles(next, `Added ${entry.year} ${entry.make} ${entry.model} to garage.`);
  };

  const handleRemoveVehicle = async (target: SavedVehicleItem) => {
    const next = user.savedVehicles.filter(
      (v) => !(v.make === target.make && v.model === target.model && v.year === target.year)
    );
    await persistVehicles(next, "Vehicle removed from garage.");
  };

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="space-y-6">
      {/* Header Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-4">
        <Link
          href="/account"
          className="rounded-full border border-border bg-bg px-4 py-1.5 text-xs font-semibold text-ink-secondary hover:text-ink"
        >
          Overview
        </Link>
        <Link
          href="/account/profile"
          className="rounded-full border border-brand bg-brand px-4 py-1.5 text-xs font-semibold text-on-brand"
        >
          Profile &amp; Address
        </Link>
        <Link
          href="/account/orders"
          className="rounded-full border border-border bg-bg px-4 py-1.5 text-xs font-semibold text-ink-secondary hover:text-ink"
        >
          Order History
        </Link>
        <Link
          href="/account/reviews"
          className="rounded-full border border-border bg-bg px-4 py-1.5 text-xs font-semibold text-ink-secondary hover:text-ink"
        >
          My Reviews
        </Link>
      </div>

      {/* Identity Card */}
      <Card surface="surface" padding="lg" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-surface-dark text-lg font-extrabold text-ink-inverse">
            {initials || "DR"}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold text-ink">{user.name}</h1>
              <Badge tone={user.role === "admin" ? "brand" : "neutral"}>{user.role}</Badge>
            </div>
            <p className="text-sm text-ink-secondary">{user.email}</p>
            <p className="text-xs text-ink-muted">Member since {formatDate(user.createdAt)}</p>
          </div>
        </div>
        {user.role === "admin" ? (
          <ButtonLink href="/admin" variant="secondary" size="sm" pill>
            Open Admin Console
          </ButtonLink>
        ) : null}
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Personal Info & Address Form */}
        <Card padding="lg" className="lg:col-span-7 space-y-5">
          <div className="border-b border-border pb-3">
            <h2 className="text-base font-bold text-ink">Personal Information &amp; Default Address</h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Used to prefill checkout forms and delivery contact details automatically.
            </p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Full Name"
                required
                value={effectiveName}
                onChange={(e) => setName(e.target.value)}
                placeholder="Oliver Bennett"
              />
              <Input
                label="Email Address"
                type="email"
                value={user.email}
                disabled
              />
              <Input
                label="Phone Number"
                type="tel"
                value={effectivePhone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setPhoneError(null);
                }}
                onBlur={() =>
                  setPhoneError(validatePhoneNumber(effectivePhone, { required: false }))
                }
                error={phoneError ?? undefined}
                hint="Prefilled at checkout (e.g. +44 7700 900123)."
                placeholder="+44 7700 900123"
              />
              <Select
                label="Country"
                value={effectiveCountry}
                onChange={(e) => setCountry(e.target.value)}
              >
                <option value="United Kingdom">United Kingdom</option>
                <option value="Ireland">Ireland</option>
                <option value="Germany">Germany</option>
                <option value="France">France</option>
                <option value="Spain">Spain</option>
                <option value="Austria">Austria</option>
                <option value="Netherlands">Netherlands</option>
              </Select>
            </div>

            <Input
              label="Street Address"
              value={effectiveStreet}
              onChange={(e) => setStreet(e.target.value)}
              placeholder="22 Deansgate, Apt 3B"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="City"
                value={effectiveCity}
                onChange={(e) => setDefaultCity(e.target.value)}
                placeholder="Manchester"
              />
              <Input
                label="Postal Code"
                value={effectivePostal}
                onChange={(e) => {
                  setPostalCode(e.target.value);
                  setPostalError(null);
                }}
                onBlur={() =>
                  setPostalError(
                    effectivePostal.trim()
                      ? validatePostalCode(effectivePostal, effectiveCountry)
                      : null
                  )
                }
                error={postalError ?? undefined}
                placeholder="M3 1AZ"
              />
            </div>

            <div className="pt-2">
              <Button type="submit" size="md" pill disabled={saving}>
                <FiSave aria-hidden="true" className="h-4 w-4" />
                <span>{saving ? "Saving..." : "Save Profile Changes"}</span>
              </Button>
            </div>
          </form>
        </Card>

        {/* Saved Vehicles Garage */}
        <Card padding="lg" className="lg:col-span-5 space-y-5">
          <div className="border-b border-border pb-3">
            <h2 className="text-base font-bold text-ink">My Saved Garage</h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Store vehicles in your account to jump straight to compatible parts.
            </p>
          </div>

          {user.savedVehicles.length === 0 ? (
            <EmptyState
              compact
              icon={<FiTruck className="h-5 w-5" />}
              title="No saved vehicles"
              description="Add your car below for one-click fitment filtering."
            />
          ) : (
            <ul className="space-y-2.5">
              {user.savedVehicles.map((v) => (
                <li
                  key={`${v.make}-${v.model}-${v.year}`}
                  className="flex items-center justify-between gap-3 rounded-card border border-border bg-surface p-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">
                      {v.year} {v.make} {v.model}
                    </p>
                    <Link
                      href={`/shop?make=${encodeURIComponent(v.make)}&model=${encodeURIComponent(v.model)}&year=${v.year}`}
                      className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline"
                    >
                      <span>Shop matching parts</span>
                      <FiArrowRight aria-hidden="true" className="h-3 w-3" />
                    </Link>
                  </div>
                  <button
                    type="button"
                    disabled={savingVehicles}
                    aria-label={`Remove ${v.year} ${v.make} ${v.model}`}
                    onClick={() => void handleRemoveVehicle(v)}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-btn border border-border bg-bg text-ink-muted hover:border-brand hover:text-brand cursor-pointer"
                  >
                    <FiTrash2 aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={handleAddVehicle} className="space-y-3 border-t border-border pt-4">
            <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">
              Add Vehicle
            </p>
            <Select
              aria-label="Make"
              value={newMake}
              onChange={(e) => {
                setNewMake(e.target.value);
                setNewModel("");
                setNewYear("");
              }}
            >
              <option value="">Select Make</option>
              {VEHICLE_FITMENT_OPTIONS.map((item) => (
                <option key={item.make} value={item.make}>
                  {item.make}
                </option>
              ))}
            </Select>
            <Select
              aria-label="Model"
              value={newModel}
              disabled={!newMake}
              onChange={(e) => {
                setNewModel(e.target.value);
                setNewYear("");
              }}
            >
              <option value="">Select Model</option>
              {models.map((m) => (
                <option key={m.model} value={m.model}>
                  {m.model}
                </option>
              ))}
            </Select>
            <Select
              aria-label="Year"
              value={newYear}
              disabled={!newModel}
              onChange={(e) => setNewYear(e.target.value)}
            >
              <option value="">Select Year</option>
              {years.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </Select>
            <Button
              type="submit"
              variant="secondary"
              fullWidth
              disabled={savingVehicles || !newMake || !newModel || !newYear}
            >
              <FiPlus aria-hidden="true" className="h-4 w-4" />
              <span>Save Vehicle</span>
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
