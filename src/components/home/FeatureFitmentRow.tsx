"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FiArrowRight, FiSearch } from "react-icons/fi";
import { VEHICLE_FITMENT_OPTIONS } from "@/lib/catalog";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { useStore } from "@/components/providers/StoreProvider";

export function FeatureFitmentRow() {
  const router = useRouter();
  const { vehicle, setVehicle } = useStore();
  const [make, setMake] = useState(vehicle?.make ?? "");
  const [model, setModel] = useState(vehicle?.model ?? "");
  const [year, setYear] = useState(vehicle?.year ? String(vehicle.year) : "");

  const selectedMake = VEHICLE_FITMENT_OPTIONS.find((item) => item.make === make);
  const models = selectedMake?.models ?? [];
  const selectedModel = models.find((m) => m.model === model);
  const years = selectedModel?.years ?? [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (make) params.set("make", make);
    if (model) params.set("model", model);
    if (year) params.set("year", year);

    if (make && model && year) {
      setVehicle({ make, model, year: Number(year) });
    }
    router.push(`/shop${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <section className="site-container section-spacing">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Dark Feature Banner */}
        <div className="relative overflow-hidden rounded-panel border border-surface-dark bg-surface-dark lg:col-span-7 min-h-[280px]">
          <Image
            src="/images/banner-performance.jpg"
            alt="Performance sports coupe"
            fill
            sizes="(max-width: 1024px) 100vw, 760px"
            className="object-cover object-right"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-surface-dark/70 md:bg-transparent md:w-1/2"
          />
          <div className="relative z-10 flex h-full flex-col justify-center p-5 sm:p-7 md:p-9 max-w-sm">
            <h2 className="text-2xl md:text-3xl font-extrabold leading-tight text-ink-inverse">
              Performance Parts Built to Perform
            </h2>
            <p className="mt-3 text-sm text-ink-inverse-muted leading-relaxed">
              Upgrade your vehicle with precision rotors, dampers, and lighting engineered for dependable control.
            </p>
            <div className="mt-6">
              <ButtonLink href="/shop?collection=performance" variant="primary" size="md">
                <span>Browse Parts</span>
                <FiArrowRight aria-hidden="true" className="h-4 w-4" />
              </ButtonLink>
            </div>
          </div>
        </div>

        {/* Light Vehicle Fitment Finder */}
        <div className="rounded-panel border border-border bg-surface p-5 sm:p-6 md:p-7 lg:col-span-5">
          <h2 className="text-xl font-bold text-ink">Find the Right Part</h2>
          <p className="mt-1 text-xs text-ink-muted">
            Select your vehicle to filter exact-fit parts.
          </p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <Select
              aria-label="Select Make"
              value={make}
              onChange={(e) => {
                setMake(e.target.value);
                setModel("");
                setYear("");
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
              aria-label="Select Model"
              value={model}
              disabled={!make}
              onChange={(e) => {
                setModel(e.target.value);
                setYear("");
              }}
            >
              <option value="">Select Model</option>
              {models.map((item) => (
                <option key={item.model} value={item.model}>
                  {item.model}
                </option>
              ))}
            </Select>

            <Select
              aria-label="Select Year"
              value={year}
              disabled={!model}
              onChange={(e) => setYear(e.target.value)}
            >
              <option value="">Select Year</option>
              {years.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </Select>

            <Button type="submit" variant="primary" fullWidth size="md" className="mt-1">
              <FiSearch aria-hidden="true" className="h-4 w-4" />
              <span>Search Parts</span>
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
