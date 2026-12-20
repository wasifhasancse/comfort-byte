"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FiArrowRight, FiCheck, FiCopy } from "react-icons/fi";
import type { Product, PromoCode } from "@/types";
import { formatCurrency, getDiscountPercent } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useStore } from "@/components/providers/StoreProvider";

interface DealsShowcaseProps {
  dealProducts: Product[];
  promoCodes: PromoCode[];
}

export function DealsShowcase({ dealProducts, promoCodes }: DealsShowcaseProps) {
  const { notify } = useStore();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const featuredDeal = dealProducts[0];
  if (!featuredDeal && promoCodes.length === 0) return null;

  const discount = featuredDeal
    ? getDiscountPercent(featuredDeal.price, featuredDeal.originalPrice)
    : null;

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      notify(`Copied promo code ${code}.`, "info");
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      notify(`Use code ${code} at cart or checkout.`, "info");
    }
  };

  return (
    <section className="site-container section-spacing">
      <SectionHeading
        title="Limited Deals & Voucher Codes"
        actionLabel="View All Deals"
        actionHref="/deals"
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Spotlight Deal */}
        {featuredDeal ? (
          <div className="grid grid-cols-1 overflow-hidden rounded-panel border border-surface-dark bg-surface-dark text-ink-inverse sm:grid-cols-12 lg:col-span-7">
            <div className="flex flex-col justify-center p-6 sm:col-span-6 sm:p-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {discount ? <Badge tone="brand">{discount}% OFF</Badge> : null}
                <Badge tone="neutral" className="bg-surface-dark-alt text-ink-inverse border-border-dark">
                  Featured Offer
                </Badge>
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-extrabold leading-tight">
                  {featuredDeal.name}
                </h3>
                <p className="text-sm text-ink-inverse-muted leading-relaxed">
                  {featuredDeal.tagline}
                </p>
              </div>
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl font-extrabold text-brand">
                  {formatCurrency(featuredDeal.price)}
                </span>
                {featuredDeal.originalPrice ? (
                  <span className="text-sm text-ink-inverse-muted line-through">
                    {formatCurrency(featuredDeal.originalPrice)}
                  </span>
                ) : null}
              </div>
              <div className="pt-1">
                <ButtonLink
                  href={`/products/${featuredDeal.slug}`}
                  variant="primary"
                  size="md"
                  pill
                >
                  <span>Shop Deal</span>
                  <FiArrowRight aria-hidden="true" className="h-4 w-4" />
                </ButtonLink>
              </div>
            </div>

            <div className="relative min-h-[220px] sm:col-span-6 bg-surface-dark-alt">
              <Link href={`/products/${featuredDeal.slug}`} className="block h-full w-full">
                <Image
                  src={featuredDeal.images[0] ?? "/images/part-headlight.jpg"}
                  alt={featuredDeal.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 380px"
                  className="object-cover"
                />
              </Link>
            </div>
          </div>
        ) : null}

        {/* Right Voucher Ticket Stack */}
        <div className="flex flex-col gap-3 lg:col-span-5">
          {promoCodes.slice(0, 3).map((promo) => {
            const isCopied = copiedCode === promo.code;
            return (
              <div
                key={promo.code}
                className="flex flex-1 flex-col justify-between gap-3 rounded-card border border-border bg-surface p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1">
                  <Badge tone="brand">
                    {promo.type === "percent" ? `${promo.value}% OFF` : `€${promo.value} OFF`}
                  </Badge>
                  <p className="text-sm font-bold text-ink truncate">{promo.label}</p>
                  <p className="text-xs text-ink-muted line-clamp-1">{promo.description}</p>
                </div>

                <div className="flex items-center gap-2 rounded-btn border border-dashed border-border-strong bg-bg px-3 py-2 shrink-0">
                  <span className="font-mono text-xs font-bold text-ink">{promo.code}</span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => void handleCopy(promo.code)}
                    className="h-7 px-2.5 text-[11px]"
                  >
                    {isCopied ? (
                      <>
                        <FiCheck aria-hidden="true" className="h-3 w-3" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <FiCopy aria-hidden="true" className="h-3 w-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
