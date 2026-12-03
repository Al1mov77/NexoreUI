import React from "react";
import { Metadata } from "next";
import TemplatesPageClient from "./TemplatesPageClient";

export const metadata: Metadata = {
  title: "Next.js & Tailwind Templates",
  description:
    "40+ full-source Next.js 15 and Tailwind CSS v4 templates: landing pages, dashboards, stores, auth flows, and portfolios. Preview live, copy the code, or install via CLI.",
  keywords: [
    "nextjs templates",
    "tailwind css templates",
    "landing page template",
    "dashboard template",
    "ecommerce template",
    "portfolio template",
    "react templates",
    "nexoreui templates",
  ],
  alternates: {
    canonical: "/templates",
  },
  openGraph: {
    type: "website",
    siteName: "NexoreUI",
    url: "https://www.nexoreui.com/templates",
    title: "Next.js & Tailwind Templates | NexoreUI",
    description:
      "40+ full-source Next.js 15 and Tailwind CSS v4 templates: landing pages, dashboards, stores, auth flows, and portfolios.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Next.js & Tailwind Templates | NexoreUI",
    description:
      "40+ full-source Next.js 15 and Tailwind CSS v4 templates. Preview live, copy the code, or install via CLI.",
  },
};

export default function TemplatesPage() {
  return <TemplatesPageClient />;
}
