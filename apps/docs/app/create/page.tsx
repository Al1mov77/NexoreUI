import React, { Suspense } from "react";
import { Metadata } from "next";
import { CreateProjectPageClient } from "./CreateProjectPageClient";

export const metadata: Metadata = {
  title: "Create Project",
  description: "Configure your framework, color tokens, radius, and font, then copy the generated npx nexoreui init command.",
  keywords: [
    "create nexore project",
    "shadcn theme generator",
    "tailwind theme customizer",
    "react component configurator",
    "nextjs project generator",
    "tailwind css v4 theme",
    "ui library cli"
  ],
  alternates: {
    canonical: "/create",
  },
  openGraph: {
    title: "Create Project | NexoreUI",
    description: "Configure your framework, color tokens, radius, and font, then copy the generated npx nexoreui init command.",
    url: "https://www.nexoreui.com/create",
    siteName: "NexoreUI",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Create Project | NexoreUI",
    description: "Configure your framework, color tokens, radius, and font, then copy the generated npx nexoreui init command.",
  },
};

export default function CreateProjectPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "NexoreUI Project & Theme Studio",
    "url": "https://www.nexoreui.com/create",
    "description": "Interactive project generator with custom themes, framework presets, component suites, and one-click copyable CLI commands.",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "publisher": {
      "@type": "Organization",
      "name": "NexoreUI",
      "logo": {
        "@type": "ImageObject",
        "url": "https://www.nexoreui.com/nexore-avatar.png"
      }
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Suspense fallback={<div className="min-h-screen bg-background text-muted-foreground flex items-center justify-center font-mono text-xs">Loading Studio...</div>}>
        <CreateProjectPageClient />
      </Suspense>
    </>
  );
}
