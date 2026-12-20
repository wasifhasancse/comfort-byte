"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { FiLock, FiShoppingBag } from "react-icons/fi";
import type { OrderRecord, ValidatedCart } from "@/types";
import { EXPRESS_SHIPPING_COST, STANDARD_SHIPPING_COST } from "@/lib/catalog";
import { formatCurrency } from "@/lib/format";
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

  const initialPromo = sp.get("promo") ?? "";
  const [promoCode] = useState(initialPromo);
  const [shippingMethod, setShippingMethod] = useState<"standard" | "express">("standard");
  const [paymentMethod, setPaymentMethod] = useState<"card" | "bank_transfer" | "cod">("card");
  const [summary, setSummary] = useState<ValidatedCart | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("Manchester");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("United Kingdom");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const effectiveFullName = fullName || user?.name || "";
  const effectiveEmail = email || user?.email || "";
  const effectivePhone = phone || user?.phone || "";
  const effectiveStreet = street || user?.street || "";
  const effectiveCity = city || user?.defaultCity || "Manchester";
  const effectivePostal = postalCode || user?.postalCode || "";
  const effectiveCountry = country || user?.country || "United Kingdom";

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
            promoCode: promoCode || undefined,
            shippingMethod,
          }),
        });
        if (res.ok && !cancelled) {
          setSummary((await res.json()) as ValidatedCart);
        }
      } catch {
        // ignore transient error
      }
    };
    void validate();
    return () => {
      cancelled = true;
    };
  }, [cart, promoCode, shippingMethod]);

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

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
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
          promoCode: promoCode || undefined,
          shippingMethod,
          paymentMethod,
          address: {
            fullName: effectiveFullName,
            email: effectiveEmail,
            phone: effectivePhone,
            street: effectiveStreet,
            city: effectiveCity,
            postalCode: effectivePostal,
            country: effectiveCountry,
          },
        }),
      });
      const data = (await res.json()) as { order?: OrderRecord; error?: string };
      if (!res.ok || !data.order) {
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

  return (
    <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Left Forms */}
      <div className="lg:col-span-7 space-y-6">
        <Card padding="lg" className="space-y-4">
          <h2 className="text-lg font-bold text-ink">1. Shipping Address</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              required
              value={effectiveFullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Oliver Bennett"
            />
            <Input
              label="Email Address"
              type="email"
              required
              value={effectiveEmail}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="oliver@example.com"
            />
            <Input
              label="Phone Number"
              type="tel"
              value={effectivePhone}
              onChange={(e) => setPhone(e.target.value)}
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
            required
            value={effectiveStreet}
            onChange={(e) => setStreet(e.target.value)}
            placeholder="Unit 14, Trafford Park Way"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="City"
              required
              value={effectiveCity}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Manchester"
            />
            <Input
              label="Postal Code"
              required
              value={effectivePostal}
              onChange={(e) => setPostalCode(e.target.value)}
              placeholder="M17 1EX"
            />
          </div>
        </Card>

        <Card padding="lg" className="space-y-4">
          <h2 className="text-lg font-bold text-ink">2. Delivery Method</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label
              className={`flex cursor-pointer items-start justify-between rounded-card border p-4 transition-colors ${
                shippingMethod === "standard"
                  ? "border-brand bg-brand-soft/40"
                  : "border-border bg-bg hover:border-border-strong"
              }`}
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
                  <p className="text-xs text-ink-muted">2–4 business days</p>
                </div>
              </div>
              <span className="text-xs font-bold text-ink">
                {(summary?.subtotal ?? 0) - (summary?.discount ?? 0) >= 50
                  ? "Free"
                  : formatCurrency(STANDARD_SHIPPING_COST)}
              </span>
            </label>

            <label
              className={`flex cursor-pointer items-start justify-between rounded-card border p-4 transition-colors ${
                shippingMethod === "express"
                  ? "border-brand bg-brand-soft/40"
                  : "border-border bg-bg hover:border-border-strong"
              }`}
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
                  <p className="text-xs text-ink-muted">1–2 business days</p>
                </div>
              </div>
              <span className="text-xs font-bold text-ink">
                {formatCurrency(EXPRESS_SHIPPING_COST)}
              </span>
            </label>
          </div>
        </Card>

        <Card padding="lg" className="space-y-4">
          <h2 className="text-lg font-bold text-ink">3. Payment Method</h2>
          <div className="space-y-2.5">
            {[
              { id: "card" as const, title: "Credit or Debit Card", desc: "Simulated checkout (no real charge made)." },
              { id: "bank_transfer" as const, title: "Direct Bank Transfer", desc: "Receive IBAN payment details on confirmation." },
              { id: "cod" as const, title: "Cash on Delivery", desc: "Pay the courier when your parts arrive." },
            ].map((option) => (
              <label
                key={option.id}
                className={`flex cursor-pointer items-start gap-3 rounded-card border p-4 transition-colors ${
                  paymentMethod === option.id
                    ? "border-brand bg-brand-soft/40"
                    : "border-border bg-bg hover:border-border-strong"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === option.id}
                  onChange={() => setPaymentMethod(option.id)}
                  className="mt-1 accent-brand"
                />
                <div>
                  <p className="text-sm font-bold text-ink">{option.title}</p>
                  <p className="text-xs text-ink-muted">{option.desc}</p>
                </div>
              </label>
            ))}
          </div>
        </Card>
      </div>

      {/* Right Order Summary */}
      <aside className="lg:col-span-5">
        <Card padding="lg" className="sticky top-24 space-y-5">
          <h2 className="text-lg font-bold text-ink">Review Items ({cart.length})</h2>

          <ul className="divide-y divide-border max-h-72 overflow-y-auto pr-1">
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

          <dl className="space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between text-ink-secondary">
              <dt>Subtotal</dt>
              <dd className="text-ink font-medium">
                {formatCurrency(summary?.subtotal ?? cart.reduce((a, i) => a + i.price * i.quantity, 0))}
              </dd>
            </div>
            {summary?.discount ? (
              <div className="flex justify-between text-success">
                <dt>Promo ({summary.appliedPromo?.code})</dt>
                <dd className="font-medium">-{formatCurrency(summary.discount)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between text-ink-secondary">
              <dt>Shipping</dt>
              <dd className="text-ink font-medium">
                {summary ? (summary.shipping === 0 ? "Free" : formatCurrency(summary.shipping)) : "..."}
              </dd>
            </div>
            <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-ink">
              <dt>Total (VAT incl.)</dt>
              <dd className="text-brand">{summary ? formatCurrency(summary.total) : "..."}</dd>
            </div>
          </dl>

          {error ? (
            <p className="rounded-btn border border-brand-border bg-brand-soft px-3 py-2 text-xs text-brand">
              {error}
            </p>
          ) : null}

          <Button type="submit" size="lg" pill fullWidth disabled={submitting}>
            <FiLock aria-hidden="true" className="h-4 w-4" />
            <span>{submitting ? "Placing Order..." : "Place Order"}</span>
          </Button>
          <p className="text-center text-[11px] text-ink-muted">
            Demo checkout creates a real order record in the backend API without charging a payment card.
          </p>
        </Card>
      </aside>
    </form>
  );
}
