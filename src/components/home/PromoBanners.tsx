import React from "react";
import Image from "next/image";
import { FiArrowRight } from "react-icons/fi";
import { ButtonLink } from "@/components/ui/Button";

export function PromoBanners() {
  return (
    <section className="site-container section-spacing">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Left Dark Banner */}
        <div className="relative overflow-hidden rounded-panel border border-surface-dark bg-surface-dark min-h-[210px]">
          <Image
            src="/images/part-brakes.jpg"
            alt="Braking and wheel components"
            fill
            sizes="(max-width: 768px) 100vw, 640px"
            className="object-cover object-right opacity-85"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-surface-dark/75 md:w-3/5 md:bg-surface-dark/80"
          />
          <div className="relative z-10 flex h-full flex-col justify-center p-7 max-w-xs">
            <h3 className="text-2xl font-extrabold text-ink-inverse">
              Brakes &amp; Rotors
            </h3>
            <p className="mt-2 text-sm text-ink-inverse-muted">
              Dependable stopping power, drilled rotors, and quiet ceramic pads.
            </p>
            <div className="mt-5">
              <ButtonLink href="/categories/brakes" variant="primary" size="sm" pill>
                <span>Shop Now</span>
                <FiArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </ButtonLink>
            </div>
          </div>
        </div>

        {/* Right Light Banner */}
        <div className="relative overflow-hidden rounded-panel border border-border bg-surface min-h-[210px]">
          <Image
            src="/images/part-oil.jpg"
            alt="Synthetic engine oils and fluids"
            fill
            sizes="(max-width: 768px) 100vw, 640px"
            className="object-cover object-right"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-surface/80 md:w-3/5 md:bg-surface/75"
          />
          <div className="relative z-10 flex h-full flex-col justify-center p-7 max-w-xs">
            <h3 className="text-2xl font-extrabold text-ink">
              Engine Oils &amp; Fluids
            </h3>
            <p className="mt-2 text-sm text-ink-secondary">
              Keep your engine running smoothly across extended service intervals.
            </p>
            <div className="mt-5">
              <ButtonLink href="/categories/oils-fluids" variant="primary" size="sm" pill>
                <span>Shop Now</span>
                <FiArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
