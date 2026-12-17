"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-background py-16 px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>
        
        <h1 className="text-4xl font-bold tracking-tight text-foreground mb-6">Privacy Policy</h1>
        
        <div className="prose prose-neutral dark:prose-invert max-w-none space-y-6">
          <p className="text-muted-foreground">Last updated: December 17, 2026</p>

          <section>
            <h2 className="text-2xl font-semibold mt-8 mb-4">1. Data Controller and Contact Information</h2>
            <p>
              This Privacy Policy explains how <strong>NexoreUI</strong> (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) 
              collects, uses, transfers, and protects your information when you browse <strong>nexoreui.com</strong>, sign in to an account, or purchase NexoreUI Pro. 
              This policy applies to all users of NexoreUI regardless of location. 
              For any questions or requests regarding your personal data, please contact us at <strong>support@nexoreui.com</strong>.
            </p>
          </section>
          
          <section>
            <h2 className="text-2xl font-semibold mt-8 mb-4">2. Personal Data Collected During Sign-In and Purchase</h2>
            <p>
              When you authenticate on NexoreUI or purchase a NexoreUI Pro license, we collect only the personal data strictly necessary to verify your account, process your order, and deliver your digital license:
            </p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>
                <strong>Email Sign-In (One-Time Code):</strong> When you sign in via email, we collect your <strong>email address</strong> to send a 6-digit verification code from <code>support@nexoreui.com</code>, verify your identity, and link your session to your license and workspace.
              </li>
              <li>
                <strong>Google Sign-In (OAuth):</strong> If you choose to sign in with Google, we receive your <strong>email address</strong>, display name, profile avatar URL, and Google account identifier from Google solely for authentication and account identification.
              </li>
              <li>
                <strong>Purchases and License Delivery:</strong> When you purchase NexoreUI Pro, we collect your <strong>email address</strong> together with order metadata (order ID, payment amount, currency, payment status, license key, and up to two invited teammate email addresses if you redeem team seats) to fulfill your order, send your receipt and access credentials, and provide technical support.
              </li>
              <li>
                <strong>Security and Anti-Abuse Signals:</strong> During sign-in and verification code requests, our security layer (Cloudflare Turnstile and rate limiting) processes request metadata to prevent automated abuse and spam.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mt-8 mb-4">3. Payment Processing and Transfer of Data to Payment Processor</h2>
            <p>
              Payments for NexoreUI Pro (in RUB via SBP / bank cards or in USD via supported methods) are processed by our third-party payment processor, <strong>Platega</strong>.
            </p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>
                <strong>Data Transmitted to the Payment Processor:</strong> When you initiate checkout, we transmit transaction data required to create and verify the payment — including your internal order identifier, payment amount, selected currency, product description, return URLs, and, where required by the payment gateway for payment confirmation or receipts, your customer email address.
              </li>
              <li>
                <strong>Payment Confirmation Webhooks:</strong> After you complete payment on the payment processor&apos;s checkout page, the payment processor sends us a signed confirmation (order identifier, transaction ID, and payment status) so we can immediately unlock your NexoreUI Pro license.
              </li>
              <li>
                <strong>No Card Storage by NexoreUI:</strong> NexoreUI <strong>never collects, receives, or stores</strong> your bank card numbers, CVV/CVC codes, or banking credentials. All payment instrument details are entered directly on the payment processor&apos;s secure infrastructure and are governed by its privacy policy and security standards.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mt-8 mb-4">4. Anonymized Technical Analytics</h2>
            <p>
              When you browse public documentation and component previews, we also collect basic technical metrics (browser, operating system, device type, pages visited, session duration, and referrer).
              <strong> We do not store your full IP address in analytics tables.</strong> Your IP is anonymized (e.g., <code>187.85.xxx.xxx</code>) before being stored for aggregate product analytics, and general location (<strong>country and city</strong>) is derived only at an aggregate level without third-party GPS tracking.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mt-8 mb-4">5. Cookies, Session, and Local Storage</h2>
            <p>
              We do not use invasive third-party advertising cookies. We use strictly functional storage mechanisms:
            </p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>
                <strong>Authentication Cookie:</strong> When you sign in, we set a signed, <code>HttpOnly</code> session cookie (<code>nexore_session</code>) so your account remains authenticated across pages.
              </li>
              <li>
                <strong>Local and Session Storage:</strong> We use your browser&apos;s <code>sessionStorage</code> and <code>localStorage</code> to store UI preferences (such as theme selection), cached license verification state, and a temporary anonymous Session ID for product analytics.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mt-8 mb-4">6. Data Retention</h2>
            <p>
              We adhere to defined data retention limits based on the category of data:
            </p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li><strong>One-Time Login Verification Codes (OTP):</strong> Automatically expire after <strong>15 minutes</strong> and are deleted immediately upon successful verification.</li>
              <li><strong>Account, Order, and License Records:</strong> Retained for the lifetime of your Pro license or active account so you can access your workspace, CLI keys, and future updates, and as required for billing verification, fraud prevention, and statutory accounting obligations.</li>
              <li><strong>Anonymized Analytics Session Records:</strong> Retained for <strong>30 days</strong>.</li>
              <li><strong>Aggregated Page Views:</strong> Retained for <strong>90 days</strong>.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mt-8 mb-4">7. Third-Party Services &amp; International Data Transfers</h2>
            <p>
              To operate NexoreUI reliably, limited data is processed by trusted infrastructure and service providers acting on our behalf:
            </p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li><strong>Platega:</strong> Payment processing, settlement, and transaction confirmation.</li>
              <li><strong>Transactional Email Provider:</strong> Delivery of 6-digit authentication codes, purchase receipts, and license notifications to your email address.</li>
              <li><strong>Google OAuth:</strong> Optional account sign-in when selected by the user.</li>
              <li><strong>Cloudflare Turnstile:</strong> Automated bot verification during sign-in.</li>
              <li><strong>Internal Health Notifications (Telegram):</strong> Strictly aggregated site-health summaries (pages visited, country, and city) with no raw IP addresses or personal account details.</li>
            </ul>
            <p className="mt-2">
              Our databases and third-party service providers may process data on servers located outside your country of residence or the European Economic Area (EEA). By using our services, you acknowledge these transfers as necessary to provide authentication, payment processing, and digital license delivery.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mt-8 mb-4">8. Purpose of Data Processing</h2>
            <p>
              We process collected information exclusively to authenticate user accounts, process payments and issue NexoreUI Pro licenses, send transactional login codes and receipts, provide engineering support, prevent fraud and abuse, and improve our components and documentation. We never sell your email address or personal data to third parties.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mt-8 mb-4">9. Your Rights (Including GDPR)</h2>
            <p>
              Depending on your jurisdiction, you have the right to request access to, correction of, export of, or deletion of the personal data we hold about you (such as your account email address and workspace records), as well as the right to object to or restrict certain processing.
            </p>
            <p className="mt-2">
              To exercise these rights, email us at <strong>support@nexoreui.com</strong> from the email address associated with your account. We will respond within a reasonable timeframe (and within 30 days where required by law). Please note that minimal transaction records may be retained where required by applicable financial or tax regulations, or to verify active licenses. You may also sign out and clear your browser cookies and local storage at any time.
            </p>
            <p className="mt-2">
              If you believe your data privacy rights have been violated, you have the right to lodge a complaint with the relevant supervisory authority or data protection agency in your jurisdiction.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
