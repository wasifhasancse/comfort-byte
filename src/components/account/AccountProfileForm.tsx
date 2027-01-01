"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  FiArrowRight,
  FiCheck,
  FiHeart,
  FiHelpCircle,
  FiLock,
  FiMapPin,
  FiPackage,
  FiPlus,
  FiSave,
  FiShoppingCart,
  FiStar,
  FiTrash2,
  FiTruck,
  FiUser,
} from "react-icons/fi";
import type { PublicUser, SavedVehicleItem } from "@/types";
import { VEHICLE_FITMENT_OPTIONS } from "@/lib/catalog";
import { cn, formatDate } from "@/lib/format";
import { normalizePhoneNumber, validatePhoneNumber, validatePostalCode } from "@/lib/validation";
import { AccountTabs } from "@/components/account/AccountTabs";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { useStore } from "@/components/providers/StoreProvider";

export function AccountProfileForm() {
  const { user, authLoading, setUser, vehicle, setVehicle, notify } = useStore();

  // Nullable overrides allow users to clear fields cleanly without snapping back
  const [nameInput, setNameInput] = useState<string | null>(null);
  const [phoneInput, setPhoneInput] = useState<string | null>(null);
  const [streetInput, setStreetInput] = useState<string | null>(null);
  const [cityInput, setCityInput] = useState<string | null>(null);
  const [postalInput, setPostalInput] = useState<string | null>(null);
  const [countryInput, setCountryInput] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [postalError, setPostalError] = useState<string | null>(null);

  // Change password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Saved garage form state
  const [newMake, setNewMake] = useState("");
  const [newModel, setNewModel] = useState("");
  const [newYear, setNewYear] = useState("");
  const [savingVehicles, setSavingVehicles] = useState(false);

  const effectiveName = nameInput ?? user?.name ?? "";
  const effectivePhone = phoneInput ?? user?.phone ?? "";
  const effectiveStreet = streetInput ?? user?.street ?? "";
  const effectiveCity = cityInput ?? user?.defaultCity ?? "";
  const effectivePostal = postalInput ?? user?.postalCode ?? "";
  const effectiveCountry = countryInput ?? user?.country ?? "United Kingdom";

  const isDirty = useMemo(() => {
    if (!user) return false;
    return (
      effectiveName !== (user.name ?? "") ||
      effectivePhone !== (user.phone ?? "") ||
      effectiveStreet !== (user.street ?? "") ||
      effectiveCity !== (user.defaultCity ?? "") ||
      effectivePostal !== (user.postalCode ?? "") ||
      effectiveCountry !== (user.country ?? "United Kingdom")
    );
  }, [
    user,
    effectiveName,
    effectivePhone,
    effectiveStreet,
    effectiveCity,
    effectivePostal,
    effectiveCountry,
  ]);

  if (authLoading) {
    return (
      <div className="space-y-6">
        <AccountTabs active="profile" />
        <Skeleton className="h-24 w-full" />
        <div className="grid gap-6 lg:grid-cols-12">
          <Skeleton className="h-80 w-full lg:col-span-7" />
          <Skeleton className="h-80 w-full lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-6">
        <AccountTabs active="profile" />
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
      </div>
    );
  }

  const selectedMake = VEHICLE_FITMENT_OPTIONS.find((m) => m.make === newMake);
  const models = selectedMake?.models ?? [];
  const selectedModel = models.find((m) => m.model === newModel);
  const years = selectedModel?.years ?? [];

  const profileChecklist = [
    { label: "Full Name", done: Boolean(user.name) },
    { label: "Phone Number", done: Boolean(user.phone) },
    { label: "Street Address", done: Boolean(user.street) },
    { label: "City & Postcode", done: Boolean(user.defaultCity && user.postalCode) },
    { label: "Saved Vehicle", done: user.savedVehicles.length > 0 || Boolean(vehicle) },
  ];
  const completeness = Math.round(
    (profileChecklist.filter((i) => i.done).length / profileChecklist.length) * 100
  );

  const resetProfileOverrides = () => {
    setNameInput(null);
    setPhoneInput(null);
    setStreetInput(null);
    setCityInput(null);
    setPostalInput(null);
    setCountryInput(null);
    setPhoneError(null);
    setPostalError(null);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveName.trim()) {
      notify("Full name cannot be empty.", "error");
      return;
    }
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
          name: effectiveName.trim(),
          phone: effectivePhone ? normalizePhoneNumber(effectivePhone) : "",
          street: effectiveStreet.trim(),
          defaultCity: effectiveCity.trim(),
          postalCode: effectivePostal.trim().toUpperCase(),
          country: effectiveCountry,
        }),
      });
      const data = (await res.json()) as { user?: PublicUser; error?: string };
      if (!res.ok || !data.user) {
        notify(data.error ?? "Failed to update profile.", "error");
        return;
      }
      setUser(data.user);
      resetProfileOverrides();
      notify("Profile and address saved.");
    } catch {
      notify("Network error while saving profile.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordFeedback(null);
    if (newPassword.length < 6) {
      setPasswordFeedback({
        type: "error",
        text: "New password must be at least 6 characters.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({ type: "error", text: "New passwords do not match." });
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setPasswordFeedback({
          type: "error",
          text: data.error ?? "Unable to update password.",
        });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordFeedback({
        type: "success",
        text: data.message ?? "Password updated.",
      });
      notify("Password updated.");
    } catch {
      setPasswordFeedback({
        type: "error",
        text: "Network error while updating password.",
      });
    } finally {
      setSavingPassword(false);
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
    if (
      vehicle &&
      vehicle.make === target.make &&
      vehicle.model === target.model &&
      vehicle.year === target.year
    ) {
      setVehicle(next[0] ?? null);
    }
    await persistVehicles(next, "Vehicle removed from garage.");
  };

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const hasAddressPreview = Boolean(effectiveStreet.trim() || effectiveCity.trim() || effectivePostal.trim());

  return (
    <div className="space-y-6">
      <AccountTabs active="profile" />

      {/* Identity Banner */}
      <Card
        surface="surface"
        padding="lg"
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-center gap-4 min-w-0">
          <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-surface-dark text-lg font-extrabold text-ink-inverse">
            {initials || "DR"}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-xl font-extrabold text-ink">{user.name}</h1>
              <Badge tone={user.role === "admin" ? "brand" : "neutral"}>{user.role}</Badge>
              <Badge tone={completeness === 100 ? "success" : "warning"}>
                {completeness}% Profile
              </Badge>
            </div>
            <p className="truncate text-sm text-ink-secondary">{user.email}</p>
            <p className="text-xs text-ink-muted">
              Member since {formatDate(user.createdAt)}
              {user.phone ? ` · ${user.phone}` : ""}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {user.role === "admin" ? (
            <ButtonLink href="/admin" variant="secondary" size="sm" pill>
              Open Admin Console
            </ButtonLink>
          ) : null}
          <ButtonLink href="/account/orders" variant="outline" size="sm" pill>
            View Orders
          </ButtonLink>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left Main Column */}
        <div className="lg:col-span-7 space-y-6">
          <form onSubmit={handleSaveProfile} className="space-y-6">
            {/* Personal Information */}
            <Card padding="lg" className="space-y-5">
              <div className="flex items-start gap-3 border-b border-border pb-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-brand">
                  <FiUser aria-hidden="true" className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-ink">Personal Information</h2>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Your name appears on published verified reviews and order receipts.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Full Name"
                  required
                  value={effectiveName}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Oliver Bennett"
                />
                <Input
                  label="Email Address"
                  type="email"
                  value={user.email}
                  disabled
                  hint="Account sign-in email cannot be changed here."
                />
                <Input
                  label="Phone Number"
                  type="tel"
                  value={effectivePhone}
                  onChange={(e) => {
                    setPhoneInput(e.target.value);
                    setPhoneError(null);
                  }}
                  onBlur={() =>
                    setPhoneError(validatePhoneNumber(effectivePhone, { required: false }))
                  }
                  error={phoneError ?? undefined}
                  hint="Required at checkout (e.g. +44 7700 900123)."
                  placeholder="+44 7700 900123"
                />
                <Select
                  label="Default Country"
                  value={effectiveCountry}
                  onChange={(e) => {
                    const nextCountry = e.target.value;
                    setCountryInput(nextCountry);
                    if (effectivePostal.trim()) {
                      setPostalError(validatePostalCode(effectivePostal, nextCountry));
                    }
                  }}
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
            </Card>

            {/* Default Shipping Address */}
            <Card padding="lg" className="space-y-5">
              <div className="flex items-start gap-3 border-b border-border pb-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-brand">
                  <FiMapPin aria-hidden="true" className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-ink">Default Shipping Address</h2>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Prefilled automatically on Step 1 of checkout for faster ordering.
                  </p>
                </div>
              </div>

              <Input
                label="Street Address"
                value={effectiveStreet}
                onChange={(e) => setStreetInput(e.target.value)}
                placeholder="22 Deansgate, Apt 3B"
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="City / Town"
                  value={effectiveCity}
                  onChange={(e) => setCityInput(e.target.value)}
                  placeholder="Manchester"
                />
                <Input
                  label={effectiveCountry === "United Kingdom" ? "UK Postcode" : "Postal Code"}
                  value={effectivePostal}
                  onChange={(e) => {
                    setPostalInput(e.target.value);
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
                  placeholder={effectiveCountry === "United Kingdom" ? "M3 1AZ" : "Postal code"}
                />
              </div>

              {hasAddressPreview ? (
                <div className="rounded-card border border-border bg-surface p-3.5 text-xs space-y-0.5">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-ink-muted">
                    Delivery Label Preview
                  </p>
                  <p className="font-semibold text-ink">{effectiveName || user.name}</p>
                  {effectiveStreet.trim() ? (
                    <p className="text-ink-secondary">{effectiveStreet.trim()}</p>
                  ) : null}
                  <p className="text-ink-secondary">
                    {[effectiveCity.trim(), effectivePostal.trim().toUpperCase()]
                      .filter(Boolean)
                      .join(", ")}
                    {effectiveCountry ? ` · ${effectiveCountry}` : ""}
                  </p>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <p className="text-xs text-ink-muted">
                  {isDirty ? "You have unsaved changes." : "All profile details are up to date."}
                </p>
                <div className="flex items-center gap-2">
                  {isDirty ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      pill
                      onClick={resetProfileOverrides}
                    >
                      Reset
                    </Button>
                  ) : null}
                  <Button type="submit" size="md" pill disabled={saving}>
                    <FiSave aria-hidden="true" className="h-4 w-4" />
                    <span>{saving ? "Saving..." : "Save Profile & Address"}</span>
                  </Button>
                </div>
              </div>
            </Card>
          </form>

          {/* Security & Password */}
          <Card padding="lg" className="space-y-5">
            <div className="flex items-start gap-3 border-b border-border pb-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-brand">
                <FiLock aria-hidden="true" className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-bold text-ink">Security &amp; Password</h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Update your account password. Requires your current password for verification.
                </p>
              </div>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4">
              <Input
                label="Current Password"
                type="password"
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  setPasswordFeedback(null);
                }}
                placeholder="Enter current password"
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="New Password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    setPasswordFeedback(null);
                  }}
                  placeholder="At least 6 characters"
                />
                <Input
                  label="Confirm New Password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setPasswordFeedback(null);
                  }}
                  placeholder="Re-enter new password"
                />
              </div>

              {passwordFeedback ? (
                <p
                  className={cn(
                    "rounded-input border px-3.5 py-2.5 text-xs font-medium",
                    passwordFeedback.type === "error"
                      ? "border-brand-border bg-brand-soft text-brand"
                      : "border-success/25 bg-success-soft text-success"
                  )}
                >
                  {passwordFeedback.text}
                </p>
              ) : null}

              <div className="flex justify-end">
                <Button type="submit" variant="secondary" size="md" pill disabled={savingPassword}>
                  {savingPassword ? "Updating..." : "Update Password"}
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* Right Sidebar Column */}
        <div className="lg:col-span-5 space-y-6">
          {/* Profile Completeness */}
          <Card padding="lg" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-ink">Profile Checklist</h2>
              <Badge tone={completeness === 100 ? "success" : "warning"}>
                {completeness}%
              </Badge>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-brand transition-all duration-300"
                style={{ width: `${completeness}%` }}
              />
            </div>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 text-xs">
              {profileChecklist.map((item) => (
                <li
                  key={item.label}
                  className={cn(
                    "flex items-center justify-between rounded-btn border px-3 py-2",
                    item.done
                      ? "border-success/25 bg-success-soft/40 text-ink"
                      : "border-border bg-surface text-ink-muted"
                  )}
                >
                  <span className="font-medium">{item.label}</span>
                  {item.done ? (
                    <FiCheck aria-hidden="true" className="h-3.5 w-3.5 text-success" />
                  ) : (
                    <span className="text-[10px] font-semibold uppercase">Missing</span>
                  )}
                </li>
              ))}
            </ul>
          </Card>

          {/* Saved Vehicles Garage */}
          <Card padding="lg" className="space-y-5">
            <div className="flex items-start gap-3 border-b border-border pb-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-brand">
                <FiTruck aria-hidden="true" className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-bold text-ink">My Saved Garage</h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Save your cars for one-click fitment filtering across the catalog.
                </p>
              </div>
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
                {user.savedVehicles.map((v) => {
                  const isActive =
                    vehicle?.make === v.make &&
                    vehicle?.model === v.model &&
                    vehicle?.year === v.year;
                  return (
                    <li
                      key={`${v.make}-${v.model}-${v.year}`}
                      className={cn(
                        "rounded-card border p-3.5 space-y-2.5 transition-colors",
                        isActive
                          ? "border-brand bg-brand-soft/30"
                          : "border-border bg-surface"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-bold text-ink">
                              {v.year} {v.make} {v.model}
                            </p>
                            {isActive ? <Badge tone="brand">Active</Badge> : null}
                          </div>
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
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {!isActive ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setVehicle(v)}
                          >
                            Set Active
                          </Button>
                        ) : null}
                        <Link
                          href={`/shop?make=${encodeURIComponent(v.make)}&model=${encodeURIComponent(v.model)}&year=${v.year}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                        >
                          <span>Shop matching parts</span>
                          <FiArrowRight aria-hidden="true" className="h-3 w-3" />
                        </Link>
                      </div>
                    </li>
                  );
                })}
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
              <div className="grid grid-cols-2 gap-2.5">
                <Select
                  aria-label="Model"
                  value={newModel}
                  disabled={!newMake}
                  onChange={(e) => {
                    setNewModel(e.target.value);
                    setNewYear("");
                  }}
                >
                  <option value="">Model</option>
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
                  <option value="">Year</option>
                  {years.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </Select>
              </div>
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

          {/* Quick Account Links */}
          <Card padding="lg" className="space-y-3">
            <h2 className="text-base font-bold text-ink">Quick Links</h2>
            <div className="grid grid-cols-1 gap-1.5 text-xs">
              {[
                { href: "/account/orders", label: "Order History & Receipts", icon: FiPackage },
                { href: "/account/reviews", label: "My Product Reviews", icon: FiStar },
                { href: "/wishlist", label: "Saved Wishlist", icon: FiHeart },
                { href: "/cart", label: "Shopping Cart", icon: FiShoppingCart },
                { href: "/support", label: "Support & Order Tracking", icon: FiHelpCircle },
              ].map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center justify-between rounded-btn border border-border bg-surface/60 px-3 py-2.5 font-medium text-ink hover:border-brand hover:text-brand transition-colors"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Icon aria-hidden="true" className="h-3.5 w-3.5 text-ink-muted" />
                      <span>{link.label}</span>
                    </span>
                    <FiArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-ink-muted" />
                  </Link>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
