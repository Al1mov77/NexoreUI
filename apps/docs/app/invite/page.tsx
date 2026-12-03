import { Suspense } from "react";
import { Metadata } from "next";
import { InvitePageClient } from "./InvitePageClient";

export const metadata: Metadata = {
  title: "Claim Team Invite",
  description: "Redeem your developer invite link for NexoreUI Pro lifetime access.",
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    type: "website",
    siteName: "NexoreUI",
    title: "Claim Team Invite | NexoreUI",
    description: "Redeem your developer invite link for NexoreUI Pro lifetime access.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Claim Team Invite | NexoreUI",
    description: "Redeem your developer invite link for NexoreUI Pro lifetime access.",
  },
};

export default function InvitePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center p-6 text-xs font-mono text-muted-foreground">
        Loading invitation...
      </div>
    }>
      <InvitePageClient />
    </Suspense>
  );
}
