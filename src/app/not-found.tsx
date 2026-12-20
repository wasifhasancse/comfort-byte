import React from "react";
import { FiCompass } from "react-icons/fi";
import { EmptyState } from "@/components/ui/EmptyState";

export default function NotFound() {
  return (
    <div className="site-container py-20">
      <EmptyState
        icon={<FiCompass className="h-6 w-6" />}
        title="Page not found"
        description="The page, category, or product link you opened does not exist or may have moved."
        actionLabel="Return Home"
        actionHref="/"
      />
    </div>
  );
}
