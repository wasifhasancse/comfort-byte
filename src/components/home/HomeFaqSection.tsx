"use client";

import React, { useState } from "react";
import { FiChevronDown, FiHeadphones, FiMail, FiPhone } from "react-icons/fi";
import { FAQ_ITEMS, STORE_INFO } from "@/lib/catalog";
import { cn } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function HomeFaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <section className="site-container section-spacing">
      <SectionHeading
        title="Common Questions & Help"
        actionLabel="Support Center"
        actionHref="/support"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left Help Desk Card */}
        <div className="rounded-panel border border-border bg-surface p-6 lg:col-span-4 space-y-5">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-btn border border-border bg-bg text-brand">
            <FiHeadphones aria-hidden="true" className="h-5 w-5" />
          </span>
          <div className="space-y-1.5">
            <h3 className="text-lg font-extrabold text-ink">Need Fitment Advice?</h3>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Send your vehicle make, model, year, or OEM code and our parts specialists will verify compatibility before dispatch.
            </p>
          </div>
          <div className="space-y-2 border-t border-border pt-4 text-xs text-ink-secondary">
            <p className="flex items-center gap-2">
              <FiPhone aria-hidden="true" className="h-3.5 w-3.5 text-brand shrink-0" />
              <span className="font-semibold text-ink">{STORE_INFO.phone}</span>
            </p>
            <p className="flex items-center gap-2">
              <FiMail aria-hidden="true" className="h-3.5 w-3.5 text-brand shrink-0" />
              <span className="truncate">{STORE_INFO.email}</span>
            </p>
            <p className="text-[11px] text-ink-muted">{STORE_INFO.hours}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href="/contact" variant="primary" size="sm" pill>
              Contact Desk
            </ButtonLink>
            <ButtonLink href="/support#track-order" variant="outline" size="sm" pill>
              Track Order
            </ButtonLink>
          </div>
        </div>

        {/* Right FAQ Accordion */}
        <div className="divide-y divide-border overflow-hidden rounded-panel border border-border bg-bg lg:col-span-8">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-surface/60 transition-colors cursor-pointer"
                >
                  <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                    <Badge tone="neutral">{item.category}</Badge>
                    <span className="text-sm font-semibold text-ink">{item.question}</span>
                  </div>
                  <FiChevronDown
                    aria-hidden="true"
                    className={cn(
                      "h-4 w-4 text-ink-muted shrink-0 transition-transform duration-150",
                      isOpen && "rotate-180"
                    )}
                  />
                </button>
                {isOpen ? (
                  <div className="border-t border-border bg-surface/50 px-5 py-4 text-sm text-ink-secondary leading-relaxed">
                    {item.answer}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
