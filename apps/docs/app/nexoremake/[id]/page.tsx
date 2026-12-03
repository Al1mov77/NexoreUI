import React from 'react';
import { Metadata } from 'next';
import SharedClientPage from './SharedClientPage';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const label = id === 'shared' ? 'Shared Component' : `Component ${id}`;

  return {
    title: `Nexore Make - ${label}`,
    description:
      'Inspect this UI component built with Nexore Make. View the live preview and export React, Vue, or HTML/CSS code.',
    openGraph: {
      title: `Nexore Make - ${label} | NexoreUI`,
      description:
        'Inspect this UI component built with Nexore Make. View the live preview and export React, Vue, or HTML/CSS code.',
      url: `https://www.nexoreui.com/nexoremake/${id}`,
      siteName: 'NexoreUI',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `Nexore Make - ${label} | NexoreUI`,
      description: 'Inspect this UI component built with Nexore Make and export React, Vue, or HTML/CSS code.',
    },
  };
}

export default function Page() {
  return <SharedClientPage />;
}
