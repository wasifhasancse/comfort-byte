"use client";

import React, { useState } from "react";
import Image from "next/image";
import { FiZoomIn } from "react-icons/fi";
import { Modal } from "@/components/ui/Modal";
import { Tooltip } from "@/components/ui/Tooltip";
import { cn } from "@/lib/format";

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const safeImages = images.length > 0 ? images : ["/images/part-headlight.jpg"];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const activeImage = safeImages[selectedIndex] ?? safeImages[0];

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:gap-4">
      {/* Vertical Thumbnails */}
      {safeImages.length > 1 ? (
        <div className="flex flex-row gap-2.5 overflow-x-auto no-scrollbar sm:w-20 sm:flex-col sm:overflow-visible shrink-0">
          {safeImages.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              aria-label={`View image ${idx + 1} of ${productName}`}
              className={cn(
                "relative h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-btn border bg-surface transition-colors cursor-pointer",
                idx === selectedIndex
                  ? "border-brand"
                  : "border-border hover:border-border-strong"
              )}
            >
              <Image
                src={img}
                alt={`${productName} thumbnail ${idx + 1}`}
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}

      {/* Main Viewer */}
      <div className="relative flex-1 overflow-hidden rounded-panel border border-border bg-surface aspect-[4/3]">
        <Image
          src={activeImage}
          alt={productName}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 560px"
          className="object-cover object-center"
        />
        <div className="absolute right-3.5 top-3.5">
          <Tooltip label="Zoom image" side="bottom">
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="Zoom product image"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg text-ink hover:border-border-strong transition-colors cursor-pointer"
            >
              <FiZoomIn aria-hidden="true" className="h-4 w-4" />
            </button>
          </Tooltip>
        </div>
      </div>

      <Modal
        open={zoomOpen}
        onClose={() => setZoomOpen(false)}
        title={productName}
        maxWidth="2xl"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-card bg-surface">
          <Image
            src={activeImage}
            alt={productName}
            fill
            sizes="960px"
            className="object-contain"
          />
        </div>
      </Modal>
    </div>
  );
}
