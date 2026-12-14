import React from 'react';
import { Metadata } from 'next';
import { DemoPageClient } from './DemoPageClient';
import { TOTAL_COMPONENTS_COUNT, TOTAL_TEMPLATES_COUNT } from '../config/navigation';

export const metadata: Metadata = {
  title: 'Product Demo',
  description:
    `2-minute walkthrough of NexoreUI: ${TOTAL_COMPONENTS_COUNT} open-source React components, ${TOTAL_TEMPLATES_COUNT} Next.js templates, the project configurator, and Nexore Make.`,
  keywords: [
    'nexoreui demo',
    'nexoreui product tour',
    'react ui components demo',
    'shadcn demo showcase',
    'nexore make demo',
    'interactive ui showcase',
    'video tour walkthrough',
  ],
  alternates: {
    canonical: '/demo',
  },
  openGraph: {
    title: 'Product Demo | NexoreUI',
    description:
      `2-minute walkthrough of NexoreUI: ${TOTAL_COMPONENTS_COUNT} open-source React components, ${TOTAL_TEMPLATES_COUNT} Next.js templates, the project configurator, and Nexore Make.`,
    url: 'https://www.nexoreui.com/demo',
    siteName: 'NexoreUI',
    type: 'video.other',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Product Demo | NexoreUI',
    description:
      `2-minute walkthrough of NexoreUI: ${TOTAL_COMPONENTS_COUNT} open-source React components, ${TOTAL_TEMPLATES_COUNT} Next.js templates, and Nexore Make.`,
  },
};

export default function DemoPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: 'NexoreUI Product Walkthrough',
    description:
      '2-minute walkthrough of NexoreUI components, templates, project configurator, and Nexore Make.',
    thumbnailUrl: 'https://www.nexoreui.com/og-image.png',
    uploadDate: '2026-09-11T21:00:00+05:00',
    contentUrl: 'https://www.nexoreui.com/videos/demo.mp4',
    embedUrl: 'https://www.nexoreui.com/demo',
    duration: 'PT2M7S',
    publisher: {
      '@type': 'Organization',
      name: 'NexoreUI',
      logo: {
        '@type': 'ImageObject',
        url: 'https://www.nexoreui.com/nexore-avatar.png',
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <DemoPageClient />
    </>
  );
}
