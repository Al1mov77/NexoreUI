import React from "react";
import { Metadata } from "next";
import NexoreMakeClient from "./NexoreMakeClient";

export const metadata: Metadata = {
  title: "Nexore Make - Visual Component Builder",
  description: "Build and customize UI components on a live visual canvas, then export clean React, Vue, or HTML/CSS code.",
  keywords: ["visual component builder", "react ui builder", "tailwind css builder", "framer motion builder", "ui code exporter"],
  alternates: {
    canonical: "/nexoremake",
  },
  openGraph: {
    type: "website",
    siteName: "NexoreUI",
    title: "Nexore Make - Visual Component Builder | NexoreUI",
    description: "Build and customize UI components on a live visual canvas, then export clean React, Vue, or HTML/CSS code.",
    url: "https://www.nexoreui.com/nexoremake",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nexore Make - Visual Component Builder | NexoreUI",
    description: "Build and customize UI components visually and export React, Vue, or HTML/CSS code.",
  },
};

export default function NexoreMakePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Nexore Make",
    "url": "https://www.nexoreui.com/nexoremake",
    "description": "Visual drag-and-drop editor to build and export React, HTML/CSS, and Vue components using Tailwind CSS and Framer Motion.",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    }
  };

  return (
    <div className="w-full min-h-screen overflow-hidden flex flex-col" style={{
      backgroundColor: 'var(--make-bg, #030303)',
      color: 'var(--make-text, #e4e4e7)',
    }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="sr-only">
        <h1>Nexore Make - Visual React Component Builder</h1>
        <p>
          Nexore Make is a visual drag-and-drop editor built directly inside NexoreUI. 
          Reposition elements, adjust corner radius, configure borders, spacing, shadows, and animations 
          visually with instant multi-framework code exports (React, HTML/CSS, and Vue). 
          Includes an AI design assistant to generate and modify components using natural language.
        </p>
        <h2>Features</h2>
        <ul>
          <li>Visual component editing with live preview</li>
          <li>Export to React, Vue, and HTML/CSS</li>
          <li>Integrated AI Assistant for UI generation</li>
          <li>Tailwind CSS and Framer Motion support</li>
        </ul>
      </div>
      
      {/* Interactive Client Application */}
      <NexoreMakeClient />
    </div>
  );
}
