"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  FiCheck,
  FiCheckCircle,
  FiCopy,
  FiCreditCard,
  FiLock,
  FiRefreshCw,
  FiShield,
  FiShoppingBag,
  FiTag,
  FiTruck,
  FiX,
} from "react-icons/fi";
import type { OrderRecord, ValidatedCart } from "@/types";
import {
  EXPRESS_SHIPPING_COST,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_COST,
} from "@/lib/catalog";
import { cn, formatCurrency } from "@/lib/format";
import {
  detectCardBrand,
  formatCardExpiry,
  formatCardNumber,
  normalizePhoneNumber,
  STORE_BANK_DETAILS,
  validateEmail,
  validatePaymentSubmission,
  validatePhoneNumber,
  validatePostalCode,
  type PaymentMethod,
} from "@/lib/validation";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useStore } from "@/components/providers/StoreProvider";

export function CheckoutView() {
  const router = useRouter();
  const sp = useSearchParams();
  const { cart, user, clearCart, notify } = useStore();

  const initialPromo = (sp.get("promo") ?? "").trim().toUpperCase();
  const [promoInput, setPromoInput] = useState(initialPromo);
  const [appliedPromoCode, setAppliedPromoCode] = useState(initialPromo);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  const [shippingMethod, setShippingMethod] = useState<"standard" | "express">("standard");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
  const [summary, setSummary] = useState<ValidatedCart | null>(null);

  // Nullable overrides allow users to clear prefilled profile values without snapping back
  const [fullNameInput, setFullNameInput] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const [phoneInput, setPhoneInput] = useState<string | null>(null);
  const [streetInput, setStreetInput] = useState<string | null>(null);
  const [cityInput, setCityInput] = useState<string | null>(null);
  const [postalInput, setPostalInput] = useState<string | null>(null);
  const [countryInput, setCountryInput] = useState<string | null>(null);

  // Payment details state
  const [cardholderName, setCardholderName] = useState<string | null>(null);
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [bankAccountName, setBankAccountName] = useState<string | null>(null);
  const [bankReference, setBankReference] = useState("");
  const [codConfirmed, setCodConfirmed] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fullName = fullNameInput ?? user?.name ?? "";
  const email = emailInput ?? user?.email ?? "";
  const phone = phoneInput ?? user?.phone ?? "";
  const street = streetInput ?? user?.street ?? "";
  const city = cityInput ?? user?.defaultCity ?? "Manchester";
  const postalCode = postalInput ?? user?.postalCode ?? "";
  const country = countryInput ?? user?.country ?? "United Kingdom";
  const effectiveCardholder = cardholderName ?? fullName;
  const effectiveBankAccount = bankAccountName ?? fullName;

  const detectedBrand = useMemo(() => detectCardBrand(cardNumber), [cardNumber]);

  const hasProfilePrefill = Boolean(
    user && (user.phone || user.street || user.defaultCity || user.postalCode)
  );

  useEffect(() => {
    if (cart.length === 0) return;
    let cancelled = false;
    const validate = async () => {
      try {
        const res = await fetch("/api/cart/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: cart.map((i) => ({
              productId: i.productId,
              quantity: i.quantity,
              variantLabel: i.variantLabel,
              variantHex: i.variantHex,
            })),
            promoCode: appliedPromoCode || undefined,
            shippingMethod,
          }),
        });
        if (res.ok && !cancelled) {
          const data = (await res.json()) as ValidatedCart;
          setSummary(data);
          if (appliedPromoCode && data.promoError) {
            setPromoFeedback(data.promoError);
          } else {
            setPromoFeedback(null);
          }
        }
      } catch {
        // ignore transient error
      }
    };
    void validate();
    return () => {
      cancelled = true;
    };
  }, [cart, appliedPromoCode, shippingMethod]);

  const shippingComplete = useMemo(() => {
    return (
      fullName.trim().length >= 2 &&
      validateEmail(email, true) === null &&
      validatePhoneNumber(phone, { required: true }) === null &&
      street.trim().length > 0 &&
      city.trim().length > 0 &&
      country.trim().length > 0 &&
      validatePostalCode(postalCode, country) === null
    );
  }, [fullName, email, phone, street, city, country, postalCode]);

  const paymentComplete = useMemo(() => {
    const check = validatePaymentSubmission(paymentMethod, {
      card: {
        cardholderName: effectiveCardholder,
        cardNumber,
        expiry: cardExpiry,
        cvv: cardCvv,
      },
      bankTransfer: {
        accountName: effectiveBankAccount,
        transferReference: bankReference,
      },
      cod: {
        confirmed: codConfirmed,
      },
    });
    return Object.keys(check.errors).length === 0;
  }, [
    paymentMethod,
    effectiveCardholder,
    cardNumber,
    cardExpiry,
    cardCvv,
    effectiveBankAccount,
    bankReference,
    codConfirmed,
  ]);

  if (cart.length === 0) {
    return (
      <EmptyState
        icon={<FiShoppingBag className="h-6 w-6" />}
        title="Nothing to check out yet"
        description="Add parts to your shopping cart before proceeding to shipping and payment."
        actionLabel="Shop Auto Parts"
        actionHref="/shop"
      />
    );
  }

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const setFieldError = (key: string, msg: string | null) => {
    setFieldErrors((prev) => {
      if (!msg && !prev[key]) return prev;
      const next = { ...prev };
      if (msg) next[key] = msg;
      else delete next[key];
      return next;
    });
  };

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(label);
      notify(`${label} copied.`, "info");
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      notify("Unable to copy to clipboard.", "error");
    }
  };

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setAppliedPromoCode("");
      setPromoFeedback(null);
      return;
    }
    setAppliedPromoCode(code);
  };

  const fillDemoCard = () => {
    if (!effectiveCardholder.trim()) setCardholderName("Oliver Bennett");
    setCardNumber("4242 4242 4242 4242");
    setCardExpiry("12/29");
    setCardCvv("123");
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.cardholderName;
      delete next.cardNumber;
      delete next.expiry;
      delete next.cvv;
      return next;
    });
  };

  const validateAll = (): Record<string, string> => {
    const errs: Record<string, string> = {};
    if (fullName.trim().length < 2) errs.fullName = "Full name is required.";
    const emailErr = validateEmail(email, true);
    if (emailErr) errs.email = emailErr;
    const phoneErr = validatePhoneNumber(phone, { required: true });
    if (phoneErr) errs.phone = phoneErr;
    if (!street.trim()) errs.street = "Street address is required.";
    if (!city.trim()) errs.city = "City is required.";
    if (!country.trim()) errs.country = "Country is required.";
    const postalErr = validatePostalCode(postalCode, country);
    if (postalErr) errs.postalCode = postalErr;

    const payCheck = validatePaymentSubmission(paymentMethod, {
      card: {
        cardholderName: effectiveCardholder,
        cardNumber,
        expiry: cardExpiry,
        cvv: cardCvv,
      },
      bankTransfer: {
        accountName: effectiveBankAccount,
        transferReference: bankReference,
      },
      cod: {
        confirmed: codConfirmed,
      },
    });
    Object.assign(errs, payCheck.errors);
    return errs;
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validationErrors = validateAll();
    setFieldErrors(validationErrors);
    const errorKeys = Object.keys(validationErrors);
    if (errorKeys.length > 0) {
      setError(validationErrors[errorKeys[0]]);
      const el = document.getElementById(`checkout-${errorKeys[0]}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        if (typeof (el as HTMLElement).focus === "function") {
          (el as HTMLElement).focus();
        }
      }
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            variantLabel: i.variantLabel,
            variantHex: i.variantHex,
          })),
          promoCode: appliedPromoCode || undefined,
          shippingMethod,
          paymentMethod,
          paymentDetails:
            paymentMethod === "card"
              ? {
                  card: {
                    cardholderName: effectiveCardholder.trim(),
                    cardNumber,
                    expiry: cardExpiry,
                    cvv: cardCvv,
                  },
                }
              : paymentMethod === "bank_transfer"
                ? {
                    bankTransfer: {
                      accountName: effectiveBankAccount.trim(),
                      transferReference: bankReference.trim() || undefined,
                    },
                  }
                : { cod: { confirmed: codConfirmed } },
          address: {
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
            phone: normalizePhoneNumber(phone),
            street: street.trim(),
            city: city.trim(),
            postalCode: postalCode.trim().toUpperCase(),
            country: country.trim(),
          },
        }),
      });
      const data = (await res.json()) as {
        order?: OrderRecord;
        error?: string;
        fieldErrors?: Record<string, string>;
      };
      if (!res.ok || !data.order) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setError(data.error ?? "Unable to place order.");
        return;
      }
      clearCart();
      notify(`Order ${data.order.orderNumber} confirmed.`);
      router.push(`/order-confirmation/${encodeURIComponent(data.order.orderNumber)}`);
    } catch {
      setError("Network error while placing your order.");
    } finally {
      setSubmitting(false);
    }
  };

  const subtotalFallback = cart.reduce((a, i) => a + i.price * i.quantity, 0);
  const freeThreshold = summary?.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD;
  const amountToFree = summary?.amountToFreeShipping ?? Math.max(0, freeThreshold - subtotalFallback);
  const afterDiscount = (summary?.subtotal ?? subtotalFallback) - (summary?.discount ?? 0);
  const freeProgressPct = Math.min(100, Math.round((Math.max(0, afterDiscount) / freeThreshold) * 100));
  const totalDisplay = summary ? summary.total : subtotalFallback;
  const standardIsFree = afterDiscount >= freeThreshold;

  return (
    <div className="space-y-6">
      {/* Progress Steps */}
      <div className="grid grid-cols-3 gap-2 rounded-panel border border-border bg-surface p-2 sm:gap-3">
        {[
          { num: 1, title: "Shipping & Contact", done: shippingComplete },
          { num: 2, title: "Delivery Method", done: shippingComplete },
          { num: 3, title: "Payment Details", done: paymentComplete },
        ].map((step) => (
          <div
            key={step.num}
            className={cn(
              "flex items-center gap-2 rounded-card border px-3 py-2.5 text-xs transition-colors",
              step.done
                ? "border-success/30 bg-bg text-ink"
                : "border-transparent bg-bg/60 text-ink-secondary"
            )}
          >
            <span
              className={cn(
                "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                step.done
                  ? "bg-success text-ink-inverse"
                  : "bg-surface-alt text-ink"
              )}
            >
              {step.done ? <FiCheck aria-hidden="true" className="h-3.5 w-3.5" /> : step.num}
            </span>
            <span className="truncate font-semibold">{step.title}</span>
          </div>
        ))}
      </div>

      <form onSubmit={handlePlaceOrder} noValidate className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left Forms */}
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Shipping Address */}
          <Card padding="lg" className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3">
              <div>
                <h2 className="text-lg font-bold text-ink">1. Shipping &amp; Contact Details</h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  A valid phone number is required so the courier can reach you on delivery day.
                </p>
              </div>
              {hasProfilePrefill ? <Badge tone="neutral">Profile Prefilled</Badge> : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="checkout-fullName"
                label="Full Name"
                required
                autoComplete="name"
                value={fullName}
                onChange={(e) => {
                  setFullNameInput(e.target.value);
                  clearFieldError("fullName");
                }}
                onBlur={() =>
                  setFieldError(
                    "fullName",
                    fullName.trim().length < 2 ? "Full name is required." : null
                  )
                }
                error={fieldErrors.fullName}
                placeholder="Oliver Bennett"
              />
              <Input
                id="checkout-email"
                label="Email Address"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmailInput(e.target.value);
                  clearFieldError("email");
                }}
                onBlur={() => setFieldError("email", validateEmail(email, true))}
                error={fieldErrors.email}
                placeholder="oliver@example.com"
              />
              <Input
                id="checkout-phone"
                label="Phone Number"
                type="tel"
                required
                autoComplete="tel"
                value={phone}
                onChange={(e) => {
                  setPhoneInput(e.target.value);
                  clearFieldError("phone");
                }}
                onBlur={() =>
                  setFieldError("phone", validatePhoneNumber(phone, { required: true }))
                }
                error={fieldErrors.phone}
                hint="Required for SMS & courier updates (e.g. +44 7700 900123)."
                placeholder="+44 7700 900123"
              />
              <Select
                id="checkout-country"
                label="Country"
                required
                autoComplete="country-name"
                value={country}
                onChange={(e) => {
                  const nextCountry = e.target.value;
                  setCountryInput(nextCountry);
                  clearFieldError("country");
                  if (postalCode.trim()) {
                    setFieldError("postalCode", validatePostalCode(postalCode, nextCountry));
                  }
                }}
                error={fieldErrors.country}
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
              id="checkout-street"
              label="Street Address"
              required
              autoComplete="street-address"
              value={street}
              onChange={(e) => {
                setStreetInput(e.target.value);
                clearFieldError("street");
              }}
              onBlur={() =>
                setFieldError("street", !street.trim() ? "Street address is required." : null)
              }
              error={fieldErrors.street}
              placeholder="Unit 14, Trafford Park Way"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="checkout-city"
                label="City / Town"
                required
                autoComplete="address-level2"
                value={city}
                onChange={(e) => {
                  setCityInput(e.target.value);
                  clearFieldError("city");
                }}
                onBlur={() => setFieldError("city", !city.trim() ? "City is required." : null)}
                error={fieldErrors.city}
                placeholder="Manchester"
              />
              <Input
                id="checkout-postalCode"
                label={country === "United Kingdom" ? "UK Postcode" : "Postal Code"}
                required
                autoComplete="postal-code"
                value={postalCode}
                onChange={(e) => {
                  setPostalInput(e.target.value);
                  clearFieldError("postalCode");
                }}
                onBlur={() =>
                  setFieldError("postalCode", validatePostalCode(postalCode, country))
                }
                error={fieldErrors.postalCode}
                placeholder={country === "United Kingdom" ? "M17 1EX" : "Enter postal code"}
              />
            </div>
          </Card>

          {/* Step 2: Delivery Method */}
          <Card padding="lg" className="space-y-4">
            <div className="border-b border-border pb-3">
              <h2 className="text-lg font-bold text-ink">2. Delivery Method</h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Orders placed before 14:00 GMT dispatch same business day from Manchester.
              </p>
            </div>

            {amountToFree > 0 ? (
              <div className="rounded-card border border-border bg-surface p-3 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-ink-secondary">
                    Add <strong className="text-ink">{formatCurrency(amountToFree)}</strong> more for
                    free standard delivery
                  </span>
                  <span className="font-bold text-ink">{freeProgressPct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-brand transition-all"
                    style={{ width: `${freeProgressPct}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-card border border-success/25 bg-success-soft/60 px-3.5 py-2.5 text-xs font-medium text-success">
                <FiCheckCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>Your order qualifies for free Standard Delivery.</span>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <label
                className={cn(
                  "flex cursor-pointer items-start justify-between rounded-card border p-4 transition-colors",
                  shippingMethod === "standard"
                    ? "border-brand bg-brand-soft/40"
                    : "border-border bg-bg hover:border-border-strong"
                )}
              >
                <div className="flex items-start gap-2.5">
                  <input
                    type="radio"
                    name="shippingMethod"
                    checked={shippingMethod === "standard"}
                    onChange={() => setShippingMethod("standard")}
                    className="mt-1 accent-brand"
                  />
                  <div>
                    <p className="text-sm font-bold text-ink">Standard Delivery</p>
                    <p className="text-xs text-ink-muted">2–4 business days · Tracked</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-ink">
                  {standardIsFree ? "Free" : formatCurrency(STANDARD_SHIPPING_COST)}
                </span>
              </label>

              <label
                className={cn(
                  "flex cursor-pointer items-start justify-between rounded-card border p-4 transition-colors",
                  shippingMethod === "express"
                    ? "border-brand bg-brand-soft/40"
                    : "border-border bg-bg hover:border-border-strong"
                )}
              >
                <div className="flex items-start gap-2.5">
                  <input
                    type="radio"
                    name="shippingMethod"
                    checked={shippingMethod === "express"}
                    onChange={() => setShippingMethod("express")}
                    className="mt-1 accent-brand"
                  />
                  <div>
                    <p className="text-sm font-bold text-ink">Express Delivery</p>
                    <p className="text-xs text-ink-muted">1–2 business days · Priority</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-ink">
                  {formatCurrency(EXPRESS_SHIPPING_COST)}
                </span>
              </label>
            </div>
          </Card>

          {/* Step 3: Payment Method Details & Validation */}
          <Card padding="lg" className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3">
              <div>
                <h2 className="text-lg font-bold text-ink">3. Payment Method</h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Choose a payment option and complete the required verification details.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                <FiLock aria-hidden="true" className="h-3.5 w-3.5 text-success" />
                <span>Encrypted Checkout</span>
              </span>
            </div>

            <div className="space-y-3">
              {/* Option A: Card */}
              <div
                className={cn(
                  "rounded-card border transition-colors overflow-hidden",
                  paymentMethod === "card"
                    ? "border-brand bg-bg"
                    : "border-border bg-bg hover:border-border-strong"
                )}
              >
                <label className="flex cursor-pointer items-start justify-between gap-3 p-4">
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === "card"}
                      onChange={() => {
                        setPaymentMethod("card");
                        setError(null);
                      }}
                      className="mt-1 accent-brand"
                    />
                    <div>
                      <p className="text-sm font-bold text-ink">Credit or Debit Card</p>
                      <p className="text-xs text-ink-muted">
                        Visa, Mastercard, Amex, Discover — simulated validation, no real charge.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Badge tone={paymentMethod === "card" ? "brand" : "neutral"}>
                      {cardNumber.replace(/\D/g, "").length >= 2 ? detectedBrand : "Card"}
                    </Badge>
                  </div>
                </label>

                {paymentMethod === "card" ? (
                  <div className="border-t border-border bg-surface/50 p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
                      <span>
                        Card numbers are validated with Luhn check only and are never stored.
                      </span>
                      <button
                        type="button"
                        onClick={fillDemoCard}
                        className="inline-flex items-center gap-1 font-semibold text-brand hover:underline cursor-pointer"
                      >
                        <FiCreditCard aria-hidden="true" className="h-3.5 w-3.5" />
                        <span>Fill Demo Card</span>
                      </button>
                    </div>

                    <Input
                      id="checkout-cardholderName"
                      label="Cardholder Name"
                      required
                      autoComplete="cc-name"
                      value={effectiveCardholder}
                      onChange={(e) => {
                        setCardholderName(e.target.value);
                        clearFieldError("cardholderName");
                      }}
                      error={fieldErrors.cardholderName}
                      placeholder="Oliver Bennett"
                    />

                    <Input
                      id="checkout-cardNumber"
                      label="Card Number"
                      required
                      inputMode="numeric"
                      autoComplete="cc-number"
                      value={cardNumber}
                      onChange={(e) => {
                        setCardNumber(formatCardNumber(e.target.value));
                        clearFieldError("cardNumber");
                      }}
                      error={fieldErrors.cardNumber}
                      placeholder="4242 4242 4242 4242"
                    />

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        id="checkout-expiry"
                        label="Expiry Date (MM/YY)"
                        required
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => {
                          setCardExpiry(formatCardExpiry(e.target.value));
                          clearFieldError("expiry");
                        }}
                        error={fieldErrors.expiry}
                        placeholder="12/29"
                      />
                      <Input
                        id="checkout-cvv"
                        label={detectedBrand === "Amex" ? "Security Code (4 digits)" : "Security Code (CVV)"}
                        required
                        type="password"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        maxLength={detectedBrand === "Amex" ? 4 : 3}
                        value={cardCvv}
                        onChange={(e) => {
                          setCardCvv(
                            e.target.value
                              .replace(/\D/g, "")
                              .slice(0, detectedBrand === "Amex" ? 4 : 3)
                          );
                          clearFieldError("cvv");
                        }}
                        error={fieldErrors.cvv}
                        placeholder={detectedBrand === "Amex" ? "1234" : "123"}
                      />
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Option B: Bank Transfer */}
              <div
                className={cn(
                  "rounded-card border transition-colors overflow-hidden",
                  paymentMethod === "bank_transfer"
                    ? "border-brand bg-bg"
                    : "border-border bg-bg hover:border-border-strong"
                )}
              >
                <label className="flex cursor-pointer items-start gap-3 p-4">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "bank_transfer"}
                    onChange={() => {
                      setPaymentMethod("bank_transfer");
                      setError(null);
                    }}
                    className="mt-1 accent-brand"
                  />
                  <div>
                    <p className="text-sm font-bold text-ink">Direct UK Bank Transfer</p>
                    <p className="text-xs text-ink-muted">
                      Order is held while payment clears. Bank details also appear on your receipt.
                    </p>
                  </div>
                </label>

                {paymentMethod === "bank_transfer" ? (
                  <div className="border-t border-border bg-surface/50 p-4 space-y-4">
                    <div className="grid gap-2.5 rounded-card border border-border bg-bg p-3.5 text-xs sm:grid-cols-2">
                      {[
                        { label: "Account Name", value: STORE_BANK_DETAILS.accountName },
                        { label: "Bank", value: STORE_BANK_DETAILS.bankName },
                        { label: "Sort Code", value: STORE_BANK_DETAILS.sortCode },
                        { label: "Account Number", value: STORE_BANK_DETAILS.accountNumber },
                        { label: "IBAN", value: STORE_BANK_DETAILS.iban },
                        { label: "BIC / SWIFT", value: STORE_BANK_DETAILS.bic },
                      ].map((row) => (
                        <div key={row.label} className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[11px] text-ink-muted">{row.label}</p>
                            <p className="truncate font-mono font-semibold text-ink">{row.value}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleCopy(row.label, row.value)}
                            aria-label={`Copy ${row.label}`}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-btn border border-border text-ink-muted hover:text-ink cursor-pointer"
                          >
                            {copiedKey === row.label ? (
                              <FiCheck aria-hidden="true" className="h-3.5 w-3.5 text-success" />
                            ) : (
                              <FiCopy aria-hidden="true" className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        id="checkout-bankAccountName"
                        label="Sender / Account Holder Name"
                        required
                        value={effectiveBankAccount}
                        onChange={(e) => {
                          setBankAccountName(e.target.value);
                          clearFieldError("bankAccountName");
                        }}
                        error={fieldErrors.bankAccountName}
                        placeholder="Name on the sending account"
                      />
                      <Input
                        id="checkout-bankReference"
                        label="Transfer Reference (Optional)"
                        value={bankReference}
                        onChange={(e) => {
                          setBankReference(e.target.value.toUpperCase());
                          clearFieldError("bankReference");
                        }}
                        error={fieldErrors.bankReference}
                        hint="Add if you already initiated the transfer."
                        placeholder="e.g. OLIVER-PARTS"
                      />
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Option C: Cash on Delivery */}
              <div
                className={cn(
                  "rounded-card border transition-colors overflow-hidden",
                  paymentMethod === "cod"
                    ? "border-brand bg-bg"
                    : "border-border bg-bg hover:border-border-strong"
                )}
              >
                <label className="flex cursor-pointer items-start gap-3 p-4">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "cod"}
                    onChange={() => {
                      setPaymentMethod("cod");
                      setError(null);
                    }}
                    className="mt-1 accent-brand"
                  />
                  <div>
                    <p className="text-sm font-bold text-ink">Cash on Delivery</p>
                    <p className="text-xs text-ink-muted">
                      Pay the courier by cash or mobile card reader when your parcel arrives.
                    </p>
                  </div>
                </label>

                {paymentMethod === "cod" ? (
                  <div className="border-t border-border bg-surface/50 p-4 space-y-2">
                    <label
                      htmlFor="checkout-codConfirmed"
                      className="flex items-start gap-2.5 text-xs text-ink cursor-pointer"
                    >
                      <input
                        id="checkout-codConfirmed"
                        type="checkbox"
                        checked={codConfirmed}
                        onChange={(e) => {
                          setCodConfirmed(e.target.checked);
                          clearFieldError("codConfirmed");
                        }}
                        className="mt-0.5 h-4 w-4 accent-brand"
                      />
                      <span>
                        I confirm payment of <strong>{formatCurrency(totalDisplay)}</strong> will be
                        ready for the courier upon delivery and my phone number is reachable.
                      </span>
                    </label>
                    {fieldErrors.codConfirmed ? (
                      <p className="text-xs text-brand">{fieldErrors.codConfirmed}</p>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
          </Card>
        </div>

        {/* Right Order Summary */}
        <aside className="lg:col-span-5">
          <Card padding="lg" className="sticky top-24 space-y-5">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-lg font-bold text-ink">Order Summary</h2>
              <Badge tone="neutral">{cart.reduce((a, i) => a + i.quantity, 0)} items</Badge>
            </div>

            <ul className="divide-y divide-border max-h-64 overflow-y-auto pr-1">
              {cart.map((item) => (
                <li
                  key={`${item.productId}-${item.variantLabel ?? "default"}`}
                  className="flex items-center gap-3 py-3"
                >
                  <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-btn border border-border bg-surface">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-ink truncate">{item.name}</p>
                    <p className="text-[11px] text-ink-muted">
                      Qty {item.quantity}{item.variantLabel ? ` · ${item.variantLabel}` : ""}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-ink">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Promo Code Box */}
            <div className="space-y-2 border-t border-border pt-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                <FiTag aria-hidden="true" className="h-3.5 w-3.5 text-brand" />
                <span>Promo Code</span>
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="e.g. DRIVE10"
                  aria-label="Promo code"
                  className="h-9.5 flex-1 rounded-input border border-border-strong bg-bg px-3 text-xs font-mono uppercase text-ink placeholder:font-sans placeholder:normal-case placeholder:text-ink-muted focus:border-brand focus:outline-none"
                />
                <Button type="button" variant="outline" size="sm" onClick={handleApplyPromo}>
                  Apply
                </Button>
              </div>
              {summary?.appliedPromo ? (
                <div className="flex items-center justify-between rounded-btn border border-success/25 bg-success-soft/60 px-2.5 py-1.5 text-[11px] text-success">
                  <span>
                    Applied <strong>{summary.appliedPromo.code}</strong> (-
                    {formatCurrency(summary.appliedPromo.discount)})
                  </span>
                  <button
                    type="button"
                    aria-label="Remove promo code"
                    onClick={() => {
                      setPromoInput("");
                      setAppliedPromoCode("");
                      setPromoFeedback(null);
                    }}
                    className="p-0.5 hover:text-ink cursor-pointer"
                  >
                    <FiX aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : promoFeedback ? (
                <p className="text-[11px] text-brand">{promoFeedback}</p>
              ) : null}
            </div>

            <dl className="space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between text-ink-secondary">
                <dt>Subtotal</dt>
                <dd className="text-ink font-medium">
                  {formatCurrency(summary?.subtotal ?? subtotalFallback)}
                </dd>
              </div>
              {summary?.discount ? (
                <div className="flex justify-between text-success">
                  <dt>Discount ({summary.appliedPromo?.code})</dt>
                  <dd className="font-medium">-{formatCurrency(summary.discount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between text-ink-secondary">
                <dt>Shipping ({shippingMethod})</dt>
                <dd className="text-ink font-medium">
                  {summary
                    ? summary.shipping === 0
                      ? "Free"
                      : formatCurrency(summary.shipping)
                    : "..."}
                </dd>
              </div>
              {summary && summary.tax > 0 ? (
                <div className="flex justify-between text-ink-secondary">
                  <dt>VAT / Tax</dt>
                  <dd className="text-ink font-medium">{formatCurrency(summary.tax)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-border pt-3 text-base font-extrabold text-ink">
                <dt>Total (VAT incl.)</dt>
                <dd className="text-brand">{summary ? formatCurrency(summary.total) : "..."}</dd>
              </div>
            </dl>

            {error ? (
              <div className="rounded-input border border-brand-border bg-brand-soft px-3.5 py-2.5 text-xs font-medium text-brand">
                {error}
              </div>
            ) : null}

            <Button type="submit" size="lg" pill fullWidth disabled={submitting}>
              <FiLock aria-hidden="true" className="h-4 w-4" />
              <span>
                {submitting
                  ? "Placing Order..."
                  : `Place Order · ${formatCurrency(totalDisplay)}`}
              </span>
            </Button>

            <div className="grid grid-cols-3 gap-2 border-t border-border pt-4 text-center text-[10px] text-ink-muted">
              <div className="space-y-1">
                <FiShield aria-hidden="true" className="mx-auto h-4 w-4 text-ink-secondary" />
                <p>2-Year Warranty</p>
              </div>
              <div className="space-y-1">
                <FiTruck aria-hidden="true" className="mx-auto h-4 w-4 text-ink-secondary" />
                <p>Tracked Courier</p>
              </div>
              <div className="space-y-1">
                <FiRefreshCw aria-hidden="true" className="mx-auto h-4 w-4 text-ink-secondary" />
                <p>30-Day Returns</p>
              </div>
            </div>
          </Card>
        </aside>
      </form>
    </div>
  );
}
