import React from "react";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { AuthForm } from "@/components/account/AuthForm";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your AI Automotive customer account.",
};

export default function LoginPage() {
  return (
    <div className="site-container pb-14 space-y-6">
      <Breadcrumb items={[{ label: "Sign In" }]} />
      <AuthForm mode="login" />
    </div>
  );
}
