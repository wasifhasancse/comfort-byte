import React from "react";
import { FiArrowRight, FiPhone, FiTool } from "react-icons/fi";
import { STORE_INFO } from "@/lib/catalog";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";

export function WorkshopProgramBanner() {
  return (
    <section className="site-container section-spacing">
      <div className="grid grid-cols-1 gap-6 rounded-panel border border-surface-dark bg-surface-dark p-6 sm:p-8 md:p-10 text-ink-inverse lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7 space-y-4">
          <Badge tone="brand" className="uppercase tracking-wider">
            Trade &amp; Workshops
          </Badge>
          <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
            Running a Garage, Fleet, or Service Bay?
          </h2>
          <p className="max-w-xl text-sm text-ink-inverse-muted leading-relaxed">
            Request consolidated pallet shipping, volume pricing on filters and synthetic fluids, and direct VIN cross-referencing from our Manchester fulfillment hub.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <ButtonLink href="/contact" variant="primary" size="md" pill>
              <span>Request Trade Quote</span>
              <FiArrowRight aria-hidden="true" className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink
              href="/brands"
              variant="outline"
              size="md"
              pill
              className="border-border-dark bg-surface-dark-alt text-ink-inverse hover:border-ink-inverse hover:bg-surface-dark-alt"
            >
              <span>Browse Partner Brands</span>
            </ButtonLink>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-card border border-border-dark bg-surface-dark-alt p-4 space-y-1.5">
            <FiTool aria-hidden="true" className="h-5 w-5 text-brand" />
            <p className="text-sm font-bold text-ink-inverse">Bulk Service Packs</p>
            <p className="text-xs text-ink-inverse-muted">
              Consolidated oil, pad, and filter cartons for recurring bay work.
            </p>
          </div>
          <div className="rounded-card border border-border-dark bg-surface-dark-alt p-4 space-y-1.5">
            <FiPhone aria-hidden="true" className="h-5 w-5 text-brand" />
            <p className="text-sm font-bold text-ink-inverse">Direct Parts Desk</p>
            <p className="text-xs text-ink-inverse-muted">
              {STORE_INFO.phone}
              <br />
              {STORE_INFO.hours}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
