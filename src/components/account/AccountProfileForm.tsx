"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FiArrowRight,
  FiCheck,
  FiEdit2,
  FiHeart,
  FiHelpCircle,
  FiLock,
  FiMail,
  FiMapPin,
  FiPackage,
  FiPhone,
  FiPlus,
  FiSave,
  FiShoppingCart,
  FiStar,
  FiTrash2,
  FiTruck,
  FiUser,
  FiX,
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

  // Independent view/edit toggles per card
  const [editingPersonal, setEditingPersonal] = useState(false);
  const [editingAddress, setEditingAddress] = useState(false);
  const [editingPassword, setEditingPassword] = useState(false);
  const [showAddVehicle, setShowAddVehicle] = useState(false);

  // Personal info draft state (nullable overrides initialized when opening edit)
  const [nameInput, setNameInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [countryInput, setCountryInput] = useState("United Kingdom");
  const [savingPersonal, setSavingPersonal] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);

  // Address draft state
  const [streetInput, setStreetInput] = useState("");
  const [cityInput, setCityInput] = useState("");
  const [postalInput, setPostalInput] = useState("");
  const [addressCountryInput, setAddressCountryInput] = useState("United Kingdom");
  const [savingAddress, setSavingAddress] = useState(false);
  const [postalError, setPostalError] = useState<string | null>(null);

  // Password state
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

  if (authLoading) {
    return (
      <div className="space-y-6">
        <AccountTabs active="profile" />
        <Skeleton className="h-36 w-full" />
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

  const startEditPersonal = () => {
    setNameInput(user.name ?? "");
    setPhoneInput(user.phone ?? "");
    setCountryInput(user.country ?? "United Kingdom");
    setPhoneError(null);
    setEditingPersonal(true);
  };

  const handleSavePersonal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) {
      notify("Full name cannot be empty.", "error");
      return;
    }
    const pErr = validatePhoneNumber(phoneInput, { required: false });
    setPhoneError(pErr);
    if (pErr) {
      notify(pErr, "error");
      return;
    }
    setSavingPersonal(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: nameInput.trim(),
          phone: phoneInput.trim() ? normalizePhoneNumber(phoneInput) : "",
          country: countryInput,
        }),
      });
      const data = (await res.json()) as { user?: PublicUser; error?: string };
      if (!res.ok || !data.user) {
        notify(data.error ?? "Failed to update personal details.", "error");
        return;
      }
      setUser(data.user);
      setEditingPersonal(false);
      notify("Personal information updated.");
    } catch {
      notify("Network error while saving personal details.", "error");
    } finally {
      setSavingPersonal(false);
    }
  };

  const startEditAddress = () => {
    setStreetInput(user.street ?? "");
    setCityInput(user.defaultCity ?? "");
    setPostalInput(user.postalCode ?? "");
    setAddressCountryInput(user.country ?? "United Kingdom");
    setPostalError(null);
    setEditingAddress(true);
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const postErr = postalInput.trim()
      ? validatePostalCode(postalInput, addressCountryInput)
      : null;
    setPostalError(postErr);
    if (postErr) {
      notify(postErr, "error");
      return;
    }
    setSavingAddress(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          street: streetInput.trim(),
          defaultCity: cityInput.trim(),
          postalCode: postalInput.trim().toUpperCase(),
          country: addressCountryInput,
        }),
      });
      const data = (await res.json()) as { user?: PublicUser; error?: string };
      if (!res.ok || !data.user) {
        notify(data.error ?? "Failed to update shipping address.", "error");
        return;
      }
      setUser(data.user);
      setEditingAddress(false);
      notify("Default shipping address updated.");
    } catch {
      notify("Network error while saving address.", "error");
    } finally {
      setSavingAddress(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordFeedback(null);
    if (newPassword.length < 6) {
      setPasswordFeedback({ type: "error", text: "New password must be at least 6 characters." });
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
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setPasswordFeedback({ type: "error", text: data.error ?? "Unable to update password." });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setEditingPassword(false);
      notify("Password updated.");
    } catch {
      setPasswordFeedback({ type: "error", text: "Network error while updating password." });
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
    const entry: SavedVehicleItem = { make: newMake, model: newModel, year: Number(newYear) };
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
    setShowAddVehicle(false);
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

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const hasSavedAddress = Boolean(user.street || user.defaultCity || user.postalCode);

  return (
    <div className="space-y-6">
      <AccountTabs active="profile" />

      {/* Identity Hero Card */}
      <div className="overflow-hidden rounded-panel border border-border bg-bg">
        <div className="flex flex-col gap-5 p-6 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center min-w-0">
            <div className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-border bg-surface-dark text-xl font-extrabold tracking-tight text-ink-inverse">
              {initials || "DR"}
            </div>
            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-2xl font-extrabold tracking-tight text-ink">
                  {user.name}
                </h1>
                <Badge tone={user.role === "admin" ? "brand" : "neutral"}>{user.role}</Badge>
                <Badge tone={completeness === 100 ? "success" : "warning"}>
                  {completeness}% Complete
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface/70 px-2.5 py-1">
                  <FiMail aria-hidden="true" className="h-3.5 w-3.5 text-ink-muted" />
                  <span>{user.email}</span>
                </span>
                {user.phone ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface/70 px-2.5 py-1">
                    <FiPhone aria-hidden="true" className="h-3.5 w-3.5 text-ink-muted" />
                    <span>{user.phone}</span>
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface/70 px-2.5 py-1 text-ink-secondary">
                  <FiMapPin aria-hidden="true" className="h-3.5 w-3.5 text-ink-muted" />
                  <span>{user.defaultCity || user.country || "United Kingdom"}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {user.role === "admin" ? (
              <ButtonLink href="/admin" variant="secondary" size="sm" pill>
                Open Admin Console
              </ButtonLink>
            ) : null}
            <ButtonLink href="/account/orders" variant="outline" size="sm" pill>
              <FiPackage aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Order History</span>
            </ButtonLink>
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-border border-t border-border bg-surface/60 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="flex items-center gap-3 px-5 py-3.5 sm:justify-center">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-btn border border-border bg-bg text-ink-muted">
              <FiUser aria-hidden="true" className="h-3.5 w-3.5" />
            </span>
            <div className="text-left">
              <p className="text-xs font-bold text-ink">{formatDate(user.createdAt)}</p>
              <p className="text-[11px] text-ink-muted">Member Since</p>
            </div>
          </div>
          <div className="flex items-center gap-3 px-5 py-3.5 sm:justify-center">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-btn border border-border bg-bg text-ink-muted">
              <FiTruck aria-hidden="true" className="h-3.5 w-3.5" />
            </span>
            <div className="text-left">
              <p className="text-xs font-bold text-ink">
                {user.savedVehicles.length}{" "}
                {user.savedVehicles.length === 1 ? "Vehicle" : "Vehicles"}
              </p>
              <p className="text-[11px] text-ink-muted">Saved Garage</p>
            </div>
          </div>
          <div className="flex items-center gap-3 px-5 py-3.5 sm:justify-center">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-btn border border-border bg-bg text-ink-muted">
              <FiCheck aria-hidden="true" className="h-3.5 w-3.5" />
            </span>
            <div className="text-left">
              <p className="text-xs font-bold text-ink">{completeness}% Complete</p>
              <p className="text-[11px] text-ink-muted">Profile Score</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left Main Column: View-to-Edit Cards */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card 1: Personal Information */}
          <Card padding="lg" className="space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-border pb-3.5">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-brand">
                  <FiUser aria-hidden="true" className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-ink">Personal Information</h2>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Click edit to update your profile name, phone number, or country.
                  </p>
                </div>
              </div>
              {!editingPersonal ? (
                <Button type="button" variant="outline" size="sm" pill onClick={startEditPersonal}>
                  <FiEdit2 aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </Button>
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingPersonal(false)}
                  aria-label="Cancel editing personal information"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-btn border border-border text-ink-muted hover:text-ink cursor-pointer"
                >
                  <FiX aria-hidden="true" className="h-4 w-4" />
                </button>
              )}
            </div>

            {!editingPersonal ? (
              <dl className="grid gap-4 sm:grid-cols-2 text-sm">
                <div className="rounded-card border border-border bg-surface/50 px-4 py-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                    Full Name
                  </dt>
                  <dd className="mt-1 font-semibold text-ink">{user.name}</dd>
                </div>
                <div className="rounded-card border border-border bg-surface/50 px-4 py-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                    Email Address
                  </dt>
                  <dd className="mt-1 truncate font-semibold text-ink">{user.email}</dd>
                </div>
                <div className="rounded-card border border-border bg-surface/50 px-4 py-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                    Phone Number
                  </dt>
                  <dd className={cn("mt-1 font-semibold", user.phone ? "text-ink" : "text-ink-muted")}>
                    {user.phone || "Not added yet"}
                  </dd>
                </div>
                <div className="rounded-card border border-border bg-surface/50 px-4 py-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                    Country / Region
                  </dt>
                  <dd className="mt-1 font-semibold text-ink">
                    {user.country || "United Kingdom"}
                  </dd>
                </div>
              </dl>
            ) : (
              <form onSubmit={handleSavePersonal} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Full Name"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Oliver Bennett"
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    value={user.email}
                    disabled
                    hint="Sign-in email cannot be changed."
                  />
                  <Input
                    label="Phone Number"
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => {
                      setPhoneInput(e.target.value);
                      setPhoneError(null);
                    }}
                    onBlur={() =>
                      setPhoneError(validatePhoneNumber(phoneInput, { required: false }))
                    }
                    error={phoneError ?? undefined}
                    hint="e.g. +44 7700 900123"
                    placeholder="+44 7700 900123"
                  />
                  <Select
                    label="Country / Region"
                    value={countryInput}
                    onChange={(e) => setCountryInput(e.target.value)}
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
                <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    pill
                    onClick={() => setEditingPersonal(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" pill disabled={savingPersonal}>
                    <FiSave aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>{savingPersonal ? "Saving..." : "Save Details"}</span>
                  </Button>
                </div>
              </form>
            )}
          </Card>

          {/* Card 2: Default Shipping Address */}
          <Card padding="lg" className="space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-border pb-3.5">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-brand">
                  <FiMapPin aria-hidden="true" className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-ink">Default Shipping Address</h2>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Used to prefill delivery details during checkout.
                  </p>
                </div>
              </div>
              {!editingAddress ? (
                <Button type="button" variant="outline" size="sm" pill onClick={startEditAddress}>
                  <FiEdit2 aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{hasSavedAddress ? "Edit" : "Add Address"}</span>
                </Button>
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingAddress(false)}
                  aria-label="Cancel editing address"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-btn border border-border text-ink-muted hover:text-ink cursor-pointer"
                >
                  <FiX aria-hidden="true" className="h-4 w-4" />
                </button>
              )}
            </div>

            {!editingAddress ? (
              hasSavedAddress ? (
                <div className="rounded-card border border-border bg-surface/50 p-4 space-y-1 text-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                    Saved Delivery Label
                  </p>
                  <p className="font-bold text-ink">{user.name}</p>
                  {user.street ? <p className="text-ink-secondary">{user.street}</p> : null}
                  <p className="text-ink-secondary">
                    {[user.defaultCity, user.postalCode].filter(Boolean).join(", ")}
                  </p>
                  <p className="text-ink-muted text-xs">
                    {user.country || "United Kingdom"}
                  </p>
                </div>
              ) : (
                <EmptyState
                  compact
                  icon={<FiMapPin className="h-5 w-5" />}
                  title="No shipping address saved"
                  description="Add your delivery address so checkout fills it in automatically."
                >
                  <Button type="button" size="sm" pill onClick={startEditAddress}>
                    <FiPlus aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Add Address</span>
                  </Button>
                </EmptyState>
              )
            ) : (
              <form onSubmit={handleSaveAddress} className="space-y-4">
                <Input
                  label="Street Address"
                  value={streetInput}
                  onChange={(e) => setStreetInput(e.target.value)}
                  placeholder="22 Deansgate, Apt 3B"
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="City / Town"
                    value={cityInput}
                    onChange={(e) => setCityInput(e.target.value)}
                    placeholder="Manchester"
                  />
                  <Input
                    label={addressCountryInput === "United Kingdom" ? "UK Postcode" : "Postal Code"}
                    value={postalInput}
                    onChange={(e) => {
                      setPostalInput(e.target.value);
                      setPostalError(null);
                    }}
                    onBlur={() =>
                      setPostalError(
                        postalInput.trim()
                          ? validatePostalCode(postalInput, addressCountryInput)
                          : null
                      )
                    }
                    error={postalError ?? undefined}
                    placeholder={addressCountryInput === "United Kingdom" ? "M3 1AZ" : "Postal code"}
                  />
                </div>
                <Select
                  label="Country"
                  value={addressCountryInput}
                  onChange={(e) => {
                    const nextCountry = e.target.value;
                    setAddressCountryInput(nextCountry);
                    if (postalInput.trim()) {
                      setPostalError(validatePostalCode(postalInput, nextCountry));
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
                <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    pill
                    onClick={() => setEditingAddress(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" pill disabled={savingAddress}>
                    <FiSave aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>{savingAddress ? "Saving..." : "Save Address"}</span>
                  </Button>
                </div>
              </form>
            )}
          </Card>

          {/* Card 3: Security & Password */}
          <Card padding="lg" className="space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-border pb-3.5">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-brand">
                  <FiLock aria-hidden="true" className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-ink">Security &amp; Password</h2>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Protected with encrypted password hashing and httpOnly session cookies.
                  </p>
                </div>
              </div>
              {!editingPassword ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  pill
                  onClick={() => {
                    setPasswordFeedback(null);
                    setEditingPassword(true);
                  }}
                >
                  <FiEdit2 aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Change</span>
                </Button>
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingPassword(false)}
                  aria-label="Cancel password change"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-btn border border-border text-ink-muted hover:text-ink cursor-pointer"
                >
                  <FiX aria-hidden="true" className="h-4 w-4" />
                </button>
              )}
            </div>

            {!editingPassword ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-border bg-surface/50 px-4 py-3 text-xs">
                <span className="font-medium text-ink">Account Password</span>
                <span className="font-mono text-ink-muted">••••••••••••</span>
              </div>
            ) : (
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
                <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    pill
                    onClick={() => setEditingPassword(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="secondary" size="sm" pill disabled={savingPassword}>
                    {savingPassword ? "Updating..." : "Update Password"}
                  </Button>
                </div>
              </form>
            )}
          </Card>
        </div>

        {/* Right Sidebar Column */}
        <div className="lg:col-span-5 space-y-6">
          {/* Profile Checklist */}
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
            <ul className="space-y-2 text-xs">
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

          {/* Saved Garage */}
          <Card padding="lg" className="space-y-4">
            <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-brand">
                  <FiTruck aria-hidden="true" className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-ink">My Saved Garage</h2>
                  <p className="text-xs text-ink-muted mt-0.5">
                    One-click fitment filtering across the store.
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                pill
                onClick={() => setShowAddVehicle((prev) => !prev)}
              >
                <FiPlus aria-hidden="true" className="h-3.5 w-3.5" />
                <span>{showAddVehicle ? "Close" : "Add"}</span>
              </Button>
            </div>

            {showAddVehicle ? (
              <form
                onSubmit={handleAddVehicle}
                className="space-y-3 rounded-card border border-border bg-surface/60 p-4"
              >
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
                  size="sm"
                  fullWidth
                  pill
                  disabled={savingVehicles || !newMake || !newModel || !newYear}
                >
                  <FiSave aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Save Vehicle</span>
                </Button>
              </form>
            ) : null}

            {user.savedVehicles.length === 0 ? (
              <EmptyState
                compact
                icon={<FiTruck className="h-5 w-5" />}
                title="No saved vehicles"
                description="Add your car to jump straight to compatible auto parts."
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
                        isActive ? "border-brand bg-brand-soft/30" : "border-border bg-surface"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <p className="truncate text-sm font-bold text-ink">
                            {v.year} {v.make} {v.model}
                          </p>
                          {isActive ? <Badge tone="brand">Active</Badge> : null}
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
          </Card>

          {/* Quick Links */}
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
