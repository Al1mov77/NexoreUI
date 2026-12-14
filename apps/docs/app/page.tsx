import React from "react";
import { Metadata } from "next";
import LandingPage from "./components/landing/LandingPage";
import { TOTAL_COMPONENTS_COUNT, TOTAL_TEMPLATES_COUNT } from "./config/navigation";

export const metadata: Metadata = {
  title: {
    absolute: "NexoreUI - React Components & Next.js Templates",
  },
  description: `${TOTAL_COMPONENTS_COUNT} open-source React components and ${TOTAL_TEMPLATES_COUNT} full-source Next.js templates built on Radix UI and Tailwind CSS v4. Copy the code directly or install with npx nexoreui.`,
  keywords: [
    "react components",
    "nextjs templates",
    "ui library",
    "tailwind css v4",
    "framer motion",
    "nextjs",
    "radix ui",
    "typescript",
    "open source",
    "copy paste components",
    "component library",
    "nexoreui",
    "shadcn alternative",
    "accessible components",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "https://www.nexoreui.com",
    siteName: "NexoreUI",
    title: "NexoreUI - React Components & Next.js Templates",
    description: `${TOTAL_COMPONENTS_COUNT} open-source React components and ${TOTAL_TEMPLATES_COUNT} full-source Next.js templates built on Radix UI and Tailwind CSS v4. Copy the code or install with npx nexoreui.`,
  },
  twitter: {
    card: "summary_large_image",
    title: "NexoreUI - React Components & Next.js Templates",
    description: `${TOTAL_COMPONENTS_COUNT} open-source React components and ${TOTAL_TEMPLATES_COUNT} full-source Next.js templates built on Radix UI and Tailwind CSS v4.`,
  },
};

export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://www.nexoreui.com/#website",
        "url": "https://www.nexoreui.com",
        "name": "NexoreUI",
        "description": `${TOTAL_COMPONENTS_COUNT} open-source React components and ${TOTAL_TEMPLATES_COUNT} full-source Next.js templates built on Radix UI and Tailwind CSS v4.`
      },
      {
        "@type": "Organization",
        "@id": "https://www.nexoreui.com/#organization",
        "name": "NexoreUI",
        "url": "https://www.nexoreui.com",
        "logo": "https://www.nexoreui.com/nexore-avatar.png"
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LandingPage />
    </>
  );
}
