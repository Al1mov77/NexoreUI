"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Copy, ArrowRight, ExternalLink, Loader2, RefreshCw, Clock } from "lucide-react";
import { TOTAL_TEMPLATES_COUNT } from "../../config/navigation";

interface LicenseData {
  license: {
    licenseKey: string;
    orderId: string;
    ownerEmail: string;
    status: string;
    tier: string;
    seatsTotal: number;
    seatsUsed: number;
  };
  invites: Array<{
    token: string;
    licenseKey: string;
    status: string;
    redeemedByEmail?: string;
  }>;
  order?: {
    orderId: string;
    customerEmail: string;
    amount: number;
    currency: string;
  };
}

export function SuccessPageClient() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");
  const fallbackKey = searchParams.get("key");

  const [data, setData] = useState<LicenseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPendingOrder, setIsPendingOrder] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [copiedInvite, setCopiedInvite] = useState<number | null>(null);
  const [copiedCli, setCopiedCli] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedAdd, setCopiedAdd] = useState(false);

  const handleRetryCheck = useCallback(() => {
    setLoading(true);
    setReloadNonce((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadDetails() {
      try {
        const query = orderId
          ? `order_id=${encodeURIComponent(orderId)}`
          : fallbackKey
            ? `key=${encodeURIComponent(fallbackKey)}`
            : "";
        if (!query) {
          if (!cancelled) setLoading(false);
          return;
        }

        let attempts = 8;
        while (attempts > 0 && !cancelled) {
          const res = await fetch(`/api/licenses/details?${query}`);
          if (res.ok) {
            const json = (await res.json()) as LicenseData;
            if (!cancelled) {
              setData(json);
              setIsPendingOrder(false);
              setLoading(false);
              if (json.license?.licenseKey) {
                try {
                  localStorage.setItem("nexoreui_license_key", json.license.licenseKey);
                  localStorage.setItem("nexoreui_is_pro", "true");
                  window.dispatchEvent(new Event("nexoreui_pro_updated"));
                } catch {}
              }
            }
            return;
          }

          const errBody = await res.json().catch(() => null);
          if (errBody?.pending && !cancelled) {
            setIsPendingOrder(true);
          }

          attempts -= 1;
          if (attempts > 0 && !cancelled) {
            await new Promise((resolve) => setTimeout(resolve, 1500));
          }
        }
      } catch {
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDetails();
    return () => {
      cancelled = true;
    };
  }, [orderId, fallbackKey, reloadNonce]);

  const origin = typeof window !== "undefined" ? window.location.origin : "https://www.nexoreui.com";
  const resolvedKey = data?.license?.licenseKey || fallbackKey || "";
  const ownerEmail = data?.license?.ownerEmail || data?.order?.customerEmail || "";
  const authSnippet = `npx nexoreui auth ${resolvedKey}`;

  const copyToClipboard = async (text: string, type: "cli" | "key" | "add" | number) => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === "cli") {
        setCopiedCli(true);
        setTimeout(() => setCopiedCli(false), 2000);
      } else if (type === "key") {
        setCopiedKey(true);
        setTimeout(() => setCopiedKey(false), 2000);
      } else if (type === "add") {
        setCopiedAdd(true);
        setTimeout(() => setCopiedAdd(false), 2000);
      } else {
        setCopiedInvite(type);
        setTimeout(() => setCopiedInvite(null), 2000);
      }
    } catch {
      // Clipboard fallback
    }
  };

  if (loading) {
    return (
      <div className="w-full min-h-screen bg-background text-foreground py-24 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="mx-auto max-w-md w-full rounded-lg border border-border bg-card p-8 text-center space-y-4">
          <Loader2 className="w-6 h-6 animate-spin text-foreground mx-auto" />
          <div className="space-y-1">
            <h1 className="text-lg font-semibold text-foreground">Confirming your payment</h1>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Verifying transaction status with Platega and provisioning your Pro license key and teammate invite seats.
            </p>
          </div>
          {orderId && (
            <div className="font-mono text-[11px] text-muted-foreground">
              Order: {orderId}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!resolvedKey) {
    return (
      <div className="w-full min-h-screen bg-background text-foreground py-24 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="mx-auto max-w-md w-full rounded-lg border border-border bg-card p-8 space-y-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              <Clock className="w-3.5 h-3.5" />
              <span>{isPendingOrder ? "Payment Confirmation Pending" : "Order Not Confirmed Yet"}</span>
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              {isPendingOrder
                ? "Waiting for payment confirmation"
                : "We could not find an active license for this order"}
            </h1>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {isPendingOrder
                ? "If you just completed your transfer, bank or blockchain confirmation can take a few moments. Click below to re-check your payment status."
                : "If you completed a payment and your license has not appeared yet, click below to re-check or sign in to your Workspace."}
            </p>
          </div>

          {orderId && (
            <div className="rounded-md border border-border bg-muted/40 px-3 py-2 font-mono text-xs text-foreground">
              Order ID: <span className="select-all">{orderId}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5">
            {orderId && (
              <button
                type="button"
                onClick={handleRetryCheck}
                className="flex-1 h-10 px-4 inline-flex items-center justify-center gap-2 rounded-md bg-foreground text-background text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Check payment status</span>
              </button>
            )}
            <Link
              href="/workspace"
              className="flex-1 h-10 px-4 inline-flex items-center justify-center gap-1.5 rounded-md border border-border bg-background hover:bg-muted text-xs font-medium text-foreground transition-colors"
            >
              <span>Open Workspace</span>
            </Link>
          </div>

          <div className="pt-3 border-t border-border text-xs text-muted-foreground font-mono">
            Need help? Contact{" "}
            <a href="mailto:support@nexoreui.com" className="text-foreground underline underline-offset-4">
              support@nexoreui.com
            </a>
          </div>
        </div>
      </div>
    );
  }

  const invitesList = data?.invites || [];

  return (
    <div className="w-full min-h-screen bg-background text-foreground py-16 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl space-y-8">
        <header className="space-y-3">
          <div className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            Order Confirmation · Pro Lifetime
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground text-balance">
            Pro License Activated
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed text-balance">
            Your account is now permanently upgraded. You have full source code access to all {TOTAL_TEMPLATES_COUNT} production templates, CLI scaffolding, and 2 teammate seats.
          </p>
        </header>

        <section className="rounded-lg border border-border bg-card p-6 space-y-5">
          <div className="font-mono text-xs uppercase tracking-wider text-muted-foreground border-b border-border/70 pb-3">
            Account Entitlement
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
            <div>
              <dt className="text-muted-foreground">Licensed Account</dt>
              <dd className="text-sm font-semibold text-foreground mt-1 truncate">
                {ownerEmail || "Verified Pro Owner"}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Access Tier</dt>
              <dd className="text-sm font-semibold text-foreground mt-1">Pro Lifetime ($39 / 3,850 ₽)</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Commercial Rights</dt>
              <dd className="text-sm font-semibold text-foreground mt-1">Unlimited SaaS</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-lg border border-border bg-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-border/70 pb-3">
            <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              Your Pro License Key
            </span>
            <span className="font-mono text-[11px] text-success font-semibold">Active & Verified</span>
          </div>

          <div className="flex items-center justify-between rounded-md border border-border bg-muted/40 p-3 font-mono text-xs sm:text-sm">
            <span className="text-foreground font-semibold select-all tracking-wider">{resolvedKey}</span>
            <button
              type="button"
              onClick={() => copyToClipboard(resolvedKey, "key")}
              className="inline-flex items-center gap-1.5 h-7 px-3 rounded border border-border bg-background hover:bg-muted text-xs font-medium text-foreground transition-colors cursor-pointer shrink-0 ml-2"
            >
              {copiedKey ? (
                <>
                  <Check className="w-3.5 h-3.5 text-success" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Key</span>
                </>
              )}
            </button>
          </div>
        </section>

        {invitesList.length > 0 && (
          <section className="rounded-lg border border-border bg-card p-6 space-y-4">
            <div className="space-y-1">
              <div className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                Teammate Invites ({invitesList.filter((inv) => inv.status === "available").length} Remaining)
              </div>
              <p className="text-xs text-muted-foreground leading-normal">
                Share each link with a colleague. Once they verify with email or Google, their seat is permanently bound and cannot be claimed again.
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              {invitesList.map((inv, idx) => {
                const inviteUrl = `${origin}/invite/${inv.token}`;
                const isRedeemed = inv.status === "redeemed";

                return (
                  <div
                    key={inv.token}
                    className="p-3 rounded-md border border-border/80 bg-muted/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-0.5 overflow-hidden">
                      <div className="flex items-center gap-2 font-mono">
                        <span className="font-semibold text-foreground">Seat {idx + 1}:</span>
                        {isRedeemed ? (
                          <span className="text-muted-foreground">
                            Claimed by {inv.redeemedByEmail}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">
                            Available to invite
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-[11px] text-muted-foreground truncate max-w-sm">
                        {inviteUrl}
                      </div>
                    </div>

                    {!isRedeemed && (
                      <button
                        type="button"
                        onClick={() => copyToClipboard(inviteUrl, idx)}
                        className="inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-md border border-border bg-background hover:bg-muted text-xs font-medium text-foreground transition-colors cursor-pointer shrink-0"
                      >
                        {copiedInvite === idx ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-success" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy link</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <section className="rounded-lg border border-border bg-card p-6 space-y-4">
          <div className="space-y-1">
            <div className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              Terminal Quickstart (npx nexoreui)
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Authenticate your machine once via CLI, then install any Pro template directly into your projects.
            </p>
          </div>

          <div className="space-y-3 pt-1">
            <div className="space-y-1.5">
              <span className="text-[11px] font-mono text-muted-foreground">1. Authenticate your machine</span>
              <div className="flex items-center justify-between rounded-md border border-border bg-muted/40 p-2.5 font-mono text-xs">
                <span className="text-foreground truncate select-all">{authSnippet}</span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(authSnippet, "cli")}
                  className="inline-flex items-center gap-1.5 h-6 px-2 rounded border border-border bg-background hover:bg-muted text-[11px] font-medium text-foreground transition-colors cursor-pointer shrink-0 ml-2"
                >
                  {copiedCli ? (
                    <>
                      <Check className="w-3 h-3 text-success" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] font-mono text-muted-foreground">2. Add any template to your app</span>
              <div className="flex items-center justify-between rounded-md border border-border bg-muted/40 p-2.5 font-mono text-xs">
                <span className="text-foreground truncate select-all">npx nexoreui add template-aura-sound-pro</span>
                <button
                  type="button"
                  onClick={() => copyToClipboard("npx nexoreui add template-aura-sound-pro", "add")}
                  className="inline-flex items-center gap-1.5 h-6 px-2 rounded border border-border bg-background hover:bg-muted text-[11px] font-medium text-foreground transition-colors cursor-pointer shrink-0 ml-2"
                >
                  {copiedAdd ? (
                    <>
                      <Check className="w-3 h-3 text-success" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>

        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <Link
            href={`/workspace?key=${encodeURIComponent(resolvedKey)}`}
            className="w-full sm:w-auto h-10 px-5 inline-flex items-center justify-center gap-2 rounded-md bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            <span>Open Team Workspace</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/templates"
            className="w-full sm:w-auto h-10 px-4 inline-flex items-center justify-center gap-1.5 rounded-md border border-border bg-background hover:bg-muted text-xs font-medium text-foreground transition-colors"
          >
            <span>Explore {TOTAL_TEMPLATES_COUNT} Templates</span>
          </Link>
          <Link
            href="/nexoremake"
            className="w-full sm:w-auto h-10 px-4 inline-flex items-center justify-center gap-1.5 rounded-md border border-border bg-background hover:bg-muted text-xs font-medium text-foreground transition-colors"
          >
            <span>Open Nexore Make</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-60" />
          </Link>
        </div>

        <div className="pt-6 border-t border-border text-center text-xs text-muted-foreground font-mono">
          Need help with your order? Reach our team at{" "}
          <a href="mailto:support@nexoreui.com" className="text-foreground underline underline-offset-4">
            support@nexoreui.com
          </a>
        </div>
      </div>
    </div>
  );
}

export default SuccessPageClient;
