import "./globals.css";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "../components/theme-provider";
import { LayoutClient } from "./LayoutClient";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: {
    default: "NexoreUI - React Components & Next.js Templates",
    template: "%s | NexoreUI",
  },
  description: "72 open-source React components and 40+ full-source Next.js templates built with Tailwind CSS v4 and Radix UI. Copy the code or install via CLI.",
  keywords: ["UI Library", "React Components", "Next.js Templates", "Tailwind CSS v4", "Radix UI", "Framer Motion", "Dark Theme", "NexoreUI", "Design System"],
  authors: [{ name: "NexoreUI" }],
  creator: "NexoreUI",
  publisher: "NexoreUI",
  metadataBase: new URL("https://www.nexoreui.com"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.nexoreui.com",
    title: "NexoreUI - React Components & Next.js Templates",
    description: "72 open-source React components and 40+ full-source Next.js templates built with Tailwind CSS v4 and Radix UI. Copy the code or install via CLI.",
    siteName: "NexoreUI"
  },
  twitter: {
    card: "summary_large_image",
    title: "NexoreUI - React Components & Next.js Templates",
    description: "72 open-source React components and 40+ full-source Next.js templates built with Tailwind CSS v4 and Radix UI."
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true }
  },
  icons: {
    icon: [
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" }
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }
    ]
  }
};

const INTRO_BOOTSTRAP_SCRIPT = `(function(){try{var p=window.location.pathname||"/";if(p.indexOf("/templates/preview")===0||p.indexOf("/nexoremake")===0)return;if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;var forced=window.location.search&&window.location.search.indexOf("intro=1")!==-1;if(!forced&&window.sessionStorage&&window.sessionStorage.getItem("nexore_intro_seen_v1")==="1")return;document.documentElement.dataset.nexoreIntro="pending";window.setTimeout(function(){if(document.documentElement.dataset.nexoreIntro==="pending"){delete document.documentElement.dataset.nexoreIntro;}},2500);}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="antialiased min-h-screen bg-background text-foreground font-sans">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <script dangerouslySetInnerHTML={{ __html: INTRO_BOOTSTRAP_SCRIPT }} />
          <LayoutClient>{children}</LayoutClient>
        </ThemeProvider>
      </body>
    </html>
  );
}
