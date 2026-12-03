import { ImageResponse } from 'next/og';

export const alt = 'Nexore Make - Component Preview';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const isShared = id === 'shared';
  const heading = isShared ? 'Shared component snapshot.' : `Component ${id.slice(0, 12)}.`;
  const subline = isShared
    ? 'Live interactive preview built in Nexore Make. Inspect styles and export React, Vue, or HTML/CSS.'
    : `Snapshot ID ${id}. Open the live canvas to inspect tokens and export clean code.`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#fafafa',
          backgroundImage:
            'linear-gradient(to right, rgba(9, 9, 11, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(9, 9, 11, 0.045) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          color: '#09090b',
          padding: '64px 72px',
          fontFamily: 'sans-serif',
          border: '1px solid #e4e4e7',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <svg width="34" height="34" viewBox="0 0 32 32" fill="none">
              <rect x="5" y="4" width="5.5" height="24" rx="2" fill="#09090b" />
              <rect x="21.5" y="4" width="5.5" height="24" rx="2" fill="#09090b" />
              <path d="M7.5 5.5L24.5 26.5" stroke="#09090b" strokeWidth="5.5" strokeLinecap="round" />
              <path d="M8.5 6.5L23.5 25.5" stroke="#fafafa" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.85" />
              <circle cx="24.5" cy="6" r="1.8" fill="#09090b" />
            </svg>
            <span style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.03em', color: '#09090b' }}>
              Nexore Make
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '8px 14px',
              borderRadius: 8,
              border: '1px solid #d4d4d8',
              backgroundColor: '#ffffff',
              fontSize: 16,
              fontFamily: 'monospace',
              color: '#52525b',
            }}
          >
            TSX / Vue / HTML
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 940 }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 800,
              letterSpacing: '-0.04em',
              lineHeight: 1.05,
              color: '#09090b',
            }}
          >
            {heading}
          </div>
          <div
            style={{
              fontSize: 26,
              lineHeight: 1.45,
              color: '#52525b',
              fontWeight: 400,
            }}
          >
            {subline}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#09090b',
              color: '#fafafa',
              padding: '12px 20px',
              borderRadius: 10,
              fontSize: 18,
              fontFamily: 'monospace',
            }}
          >
            {`nexoreui.com/nexoremake/${id.slice(0, 18)}`}
          </div>
          <span style={{ fontSize: 18, fontFamily: 'monospace', color: '#71717a' }}>
            NexoreUI
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
