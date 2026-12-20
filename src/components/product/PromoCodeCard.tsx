"use client";

import React, { useState } from "react";
import { FiCheck, FiCopy } from "react-icons/fi";
import type { PromoCode } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function PromoCodeCard({ promo }: { promo: PromoCode }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(promo.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <Card surface="surface" padding="md" className="flex flex-col justify-between gap-4">
      <div className="space-y-2">
        <Badge tone="brand">
          {promo.type === "percent" ? `${promo.value}% OFF` : `£${promo.value} OFF`}
        </Badge>
        <h3 className="text-base font-bold text-ink">{promo.label}</h3>
        <p className="text-xs text-ink-secondary leading-relaxed">{promo.description}</p>
      </div>
      <div className="flex items-center justify-between gap-2 rounded-btn border border-dashed border-border-strong bg-bg px-3 py-2">
        <span className="font-mono text-sm font-bold text-ink">{promo.code}</span>
        <Button variant="secondary" size="sm" onClick={() => void handleCopy()}>
          {copied ? (
            <>
              <FiCheck aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <FiCopy aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </Button>
      </div>
    </Card>
  );
}
