import React from "react";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { AuthForm } from "@/components/account/AuthForm";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create an AI Automotive account to track orders and save vehicle fitment.",
};

export default function RegisterPage() {
  return (
    <div className="site-container pb-14 space-y-6">
      <Breadcrumb items={[{ label: "Create Account" }]} />
      <AuthForm mode="register" />
    </div>
  );
}
