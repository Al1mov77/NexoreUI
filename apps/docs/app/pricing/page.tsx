import { Suspense } from "react";
import { Metadata } from "next";
import { PricingPageClient } from "./PricingPageClient";
import { TOTAL_TEMPLATES_COUNT } from "../config/navigation";

export const metadata: Metadata = {
  title: "Pricing",
  description: `One-time $39 / 3,850 ₽ launch license ($79 / 7,800 ₽ regular) for lifetime access to ${TOTAL_TEMPLATES_COUNT} Next.js templates, full source code, CLI scaffolding, unlimited Nexore Make exports, and 2 team seats.`,
  keywords: [
    "nexoreui pricing",
    "react templates lifetime",
    "next.js 15 templates pro",
    "ui library commercial license",
    "nexore make pro export",
    "tailwind v4 templates"
  ],
  alternates: {
    canonical: "/pricing"
  },
  openGraph: {
    title: "Pricing | NexoreUI",
    description: `One-time $39 / 3,850 ₽ launch license for ${TOTAL_TEMPLATES_COUNT} full-source Next.js templates, CLI scaffolding, unlimited Nexore Make exports, and 2 developer team seats.`,
    url: "https://www.nexoreui.com/pricing",
    siteName: "NexoreUI",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Pricing | NexoreUI",
    description: `One-time $39 / 3,850 ₽ launch license for ${TOTAL_TEMPLATES_COUNT} full-source Next.js templates, CLI scaffolding, and 2 developer team seats.`
  }
};

export default function PricingPage() {
  return (
    <Suspense fallback={null}>
      <PricingPageClient />
    </Suspense>
  );
}
