"use client";

import React from "react";
import Link from "next/link";
import { TOTAL_TEMPLATES_COUNT } from "../config/navigation";
import { ArrowLeft, ShieldCheck, Mail, ArrowUpRight } from "lucide-react";

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-background py-16 px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-10">
        <div>
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-muted-foreground hover:text-foreground mb-6 transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to Home</span>
          </Link>
          
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md border border-border bg-muted/40 font-mono text-[11px] text-muted-foreground">
              <span>Public Commercial Agreement</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              Terms of Service & Public Offer
            </h1>
            <p className="text-sm text-muted-foreground">
              Last updated: December 17, 2026 • Effective worldwide
            </p>
          </div>
        </div>
        
        <div className="space-y-8 text-foreground/90 text-sm leading-relaxed">
          <section className="rounded-xl border border-border bg-card p-5 space-y-2 shadow-xs">
            <div className="flex items-center gap-2 font-semibold text-foreground">
              <ShieldCheck className="w-4 h-4 text-foreground" />
              <span className="font-mono text-xs uppercase tracking-wider">Service Summary & Verification</span>
            </div>
            <p className="text-muted-foreground text-xs leading-normal">
              NexoreUI delivers digital developer software assets, production Next.js templates, uncompiled TypeScript source packages, and visual canvas tools.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-foreground border-b border-border/70 pb-2">
              1. Subject of the Agreement
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm">
              This document constitutes a binding public offer and agreement between NexoreUI (&quot;Service&quot;, &quot;we&quot;, &quot;us&quot;) and the customer (&quot;User&quot;, &quot;you&quot;). 
              By completing a payment for NexoreUI Pro or using website assets, you agree to comply with and be bound by these Terms.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-foreground border-b border-border/70 pb-2">
              2. Description of Digital Products & Pricing
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm">
              NexoreUI provides digital licenses for developer templates and tools:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-muted-foreground">
              <li>
                <strong className="text-foreground">Free Community Tier ($0 / 0 ₽):</strong> Open-source components provided free of charge under the standard MIT license.
              </li>
              <li>
                <strong className="text-foreground">NexoreUI Pro Lifetime Access:</strong> One-time fee of <strong className="text-foreground">$39 / 3,850 ₽</strong> (standard regular price $79 / 7,800 ₽). Payment is accepted in RUB (via SBP and bank cards) or USD (via supported payment methods) through our payment processor, with the exact total displayed before confirmation. Includes full source code for {TOTAL_TEMPLATES_COUNT} Pro templates, CLI generator access, unlimited code exports in Nexore Make, workspace management, two permanent developer invite links, and all future updates.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-foreground border-b border-border/70 pb-2">
              3. Delivery Terms & Order Fulfillment
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm">
              All items provided by NexoreUI are <strong className="text-foreground">strictly digital goods</strong>. Delivery is instantaneous:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-muted-foreground">
              <li>Upon successful transaction confirmation via our payment processor, digital access keys, license tokens, and download access are granted immediately on screen.</li>
              <li>A digital confirmation receipt and access credentials are dispatched to your provided email address within minutes.</li>
              <li>No physical shipment or freight delivery is required.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-foreground border-b border-border/70 pb-2">
              4. Refund & Cancellation Policy
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm">
              Due to the immediate digital fulfillment and uncompiled source code access provided with NexoreUI Pro:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-muted-foreground">
              <li><strong className="text-foreground">All sales are final.</strong> Because digital code assets, repository access, and license credentials cannot be revoked or returned once downloaded, purchases are non-refundable.</li>
              <li>In accordance with statutory consumer protection standards for digital goods (including EU Directive 2011/83/EU Article 16(m)), you acknowledge and agree that digital delivery commences immediately upon transaction completion, waiving statutory withdrawal rights.</li>
              <li><strong className="text-foreground">Engineering Assistance:</strong> If you encounter code compilation errors or discrepancies with documented component behavior, our core team assists directly with code remediation. Contact us at <span className="font-mono text-foreground font-semibold">support@nexoreui.com</span>.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-foreground border-b border-border/70 pb-2">
              5. Commercial License & Intellectual Property
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm">
              Purchasing NexoreUI Pro grants you a perpetual, worldwide, non-exclusive commercial license to:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-muted-foreground">
              <li>Use the source code in unlimited personal, SaaS, client, and commercial projects.</li>
              <li>Modify, adapt, and build applications on top of the templates without paying royalties.</li>
              <li>Share permanent access with up to 2 direct team colleagues using your unique account invite tokens.</li>
              <li><strong className="text-foreground">Restrictions:</strong> You may not redistribute, resell, or publish the raw standalone source code bundles as a competing template pack or UI theme marketplace item.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-foreground border-b border-border/70 pb-2">
              6. Warranties and Disclaimer of Warranties
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm">
              We guarantee that upon successful payment confirmation, the User receives immediate digital access to the active NexoreUI Pro license key, source code templates, CLI access, and team invite seats described on the pricing page at the time of purchase, together with engineering assistance via <span className="font-mono text-foreground font-semibold">support@nexoreui.com</span> for documented technical issues.
            </p>
            <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-muted-foreground">
              <li>
                <strong className="text-foreground">&quot;As Is&quot; Disclaimer:</strong> Except for the express delivery commitment above, all software, templates, UI components, CLI packages, visual builder exports, and documentation are provided strictly on an <strong className="text-foreground">&quot;AS IS&quot; and &quot;AS AVAILABLE&quot;</strong> basis, without warranties of any kind, whether express, implied, or statutory — including implied warranties of merchantability, fitness for a particular purpose, uninterrupted or error-free operation, or non-infringement.
              </li>
              <li>
                <strong className="text-foreground">Third-Party Compatibility:</strong> NexoreUI does not guarantee that templates or components will operate without adaptation in every custom codebase, third-party hosting environment, browser version, or future breaking release of external dependencies (such as React, Next.js, Tailwind CSS, or Radix UI).
              </li>
              <li>
                <strong className="text-foreground">Limitation of Liability:</strong> To the maximum extent permitted by applicable law, NexoreUI shall not be liable for any indirect, incidental, special, consequential, or lost-profit damages resulting from the use or inability to use the Service. In all cases, NexoreUI&apos;s total aggregate liability under this Agreement shall not exceed the actual amount paid by the User for the NexoreUI Pro license.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-foreground border-b border-border/70 pb-2">
              7. Amendments and Procedure for Changing Terms
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm">
              NexoreUI may revise, update, or supplement these Terms, including product descriptions, supported payment methods, and pricing for new purchases, from time to time:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-muted-foreground">
              <li>
                <strong className="text-foreground">Publication and Notice:</strong> Any updated version of these Terms will be published on this page (<code>https://www.nexoreui.com/terms</code>) with an updated &quot;Last updated&quot; date. For material changes affecting existing account holders, we may also notify Users via the website interface or by email to the address linked to the account.
              </li>
              <li>
                <strong className="text-foreground">Effective Date and Acceptance:</strong> Changes take effect immediately upon publication on the website unless a later effective date is expressly stated. Continued access to or use of NexoreUI after the effective date constitutes your binding acceptance of the revised Terms. If you do not agree with the updated Terms, you must discontinue using the Service.
              </li>
              <li>
                <strong className="text-foreground">Preservation of Existing Licenses:</strong> Price adjustments or changes to future plans apply solely to new purchases and do not retroactively revoke or reduce the perpetual commercial license rights already granted to existing NexoreUI Pro lifetime license holders.
              </li>
            </ul>
          </section>

          <section className="rounded-xl border border-border bg-card p-6 space-y-4 shadow-xs">
            <div className="flex items-center gap-2 font-semibold text-foreground">
              <Mail className="w-4 h-4 text-muted-foreground" />
              <h2 className="text-sm font-mono uppercase tracking-wider">8. Customer Support &amp; Inquiries</h2>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Our engineering team is available 24/7 to assist with license activation, installation issues, and billing inquiries:
            </p>
            <div className="p-3.5 rounded-lg border border-border bg-muted/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono text-muted-foreground">Engineering Support Email</div>
                <a href="mailto:support@nexoreui.com" className="text-sm font-mono font-semibold text-foreground hover:underline">
                  support@nexoreui.com
                </a>
              </div>
              <Link
                href="/support"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-foreground text-background text-xs font-semibold hover:opacity-90 transition-opacity"
              >
                <span>Support Center</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
