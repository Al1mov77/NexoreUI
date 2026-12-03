import { Suspense } from "react";
import { Metadata } from "next";
import { WorkspacePageClient } from "./WorkspacePageClient";

export const metadata: Metadata = {
  title: "Workspace & License Management",
  description: "Manage your NexoreUI Pro license, CLI keys, and developer seat invite links.",
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    type: "website",
    siteName: "NexoreUI",
    title: "Workspace & License Management | NexoreUI",
    description: "Manage your NexoreUI Pro license, CLI keys, and developer seat invite links.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Workspace & License Management | NexoreUI",
    description: "Manage your NexoreUI Pro license, CLI keys, and developer seat invite links.",
  },
};

export default function WorkspacePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center p-6 text-xs font-mono text-muted-foreground">
        Loading workspace...
      </div>
    }>
      <WorkspacePageClient />
    </Suspense>
  );
}
