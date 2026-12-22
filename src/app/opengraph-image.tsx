import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Sarodha — Hand-tied bouquets, same-day delivery in Bengaluru';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#0a0a0a',
          backgroundImage: 'radial-gradient(circle at 25% 25%, rgba(217, 103, 154, 0.15) 0%, transparent 50%), radial-gradient(circle at 75% 75%, rgba(217, 103, 154, 0.1) 0%, transparent 50%)',
        }}
      >
        {/* Sarodha Logo SVG */}
        <svg
          viewBox="-420 -350 840 510"
          width="280"
          height="330"
          style={{
            marginBottom: '30px',
            filter: 'drop-shadow(0 20px 40px rgba(217, 103, 154, 0.3))',
          }}
        >
          {/* Lotus petals */}
          <g fill="#d9679a">
            <path d="M0 -330 C-50 -250 -92 -170 -84 -105 C-78 -62 -52 -44 -18 -38 C-46 -54 -63 -74 -65 -110 C-68 -172 -34 -250 0 -330Z"/>
            <path d="M-131 -338 C-180 -262 -186 -150 -96 -70 C-148 -152 -148 -246 -124 -318 C-100 -300 -74 -282 -50 -258 C-66 -292 -98 -320 -131 -338Z"/>
            <path d="M-294 -262 C-292 -150 -184 -30 -18 -8 C-166 -52 -254 -150 -270 -238 C-240 -234 -200 -226 -166 -212 C-200 -236 -250 -254 -294 -262Z"/>
            <path d="M-403 -35 C-328 -8 -288 42 -200 60 C-122 74 -62 42 -14 14 C-72 32 -132 44 -196 36 C-260 26 -300 -8 -354 -30 C-318 -50 -280 -60 -232 -62 C-290 -78 -350 -66 -403 -35Z"/>
            <path d="M0 -330 C50 -250 92 -170 84 -105 C78 -62 52 -44 18 -38 C46 -54 63 -74 65 -110 C68 -172 34 -250 0 -330Z"/>
            <path d="M131 -338 C180 -262 186 -150 96 -70 C148 -152 148 -246 124 -318 C100 -300 74 -282 50 -258 C66 -292 98 -320 131 -338Z"/>
            <path d="M294 -262 C292 -150 184 -30 18 -8 C166 -52 254 -150 270 -238 C240 -234 200 -226 166 -212 C200 -236 250 -254 294 -262Z"/>
            <path d="M403 -35 C328 -8 288 42 200 60 C122 74 62 42 14 14 C72 32 132 44 196 36 C260 26 300 -8 354 -30 C318 -50 280 -60 232 -62 C290 -78 350 -66 403 -35Z"/>
          </g>
          {/* Veena */}
          <g fill="#5a130e">
            <circle cy="-133" r="36"/>
            <circle cy="-133" r="28" fill="none" stroke="#d9679a" stroke-width="2" opacity="0.7"/>
            <path d="M-7 -232 q7 -9 14 0 L9 24 H-9Z"/>
            <path d="M-2.5 -222 V14 M2.5 -222 V14" stroke="#d9679a" stroke-width="1.2" opacity="0.6" fill="none"/>
            <rect x="6" y="-214.5" width="16" height="5" rx="2"/>
            <circle cx="24" cy="-212" r="5.5"/>
            <rect x="-22" y="-200.5" width="16" height="5" rx="2"/>
            <circle cx="-24" cy="-198" r="5.5"/>
            <rect x="6" y="-187.5" width="16" height="5" rx="2"/>
            <circle cx="24" cy="-185" r="5.5"/>
            <rect x="-22" y="-172.5" width="16" height="5" rx="2"/>
            <circle cx="-24" cy="-170" r="5.5"/>
            <rect x="-22" y="-98.5" width="16" height="5" rx="2"/>
            <circle cx="-24" cy="-96" r="5.5"/>
            <rect x="-22" y="-76.5" width="16" height="5" rx="2"/>
            <circle cx="-24" cy="-74" r="5.5"/>
            <path d="M-11 6 C-16 32 -57 42 -57 92 A57 57 0 0 0 57 92 C57 42 16 32 11 6Z"/>
            <path d="M-8 16 C-12 38 -49 50 -49 92 A49 49 0 0 0 49 92 C49 50 12 38 8 16" fill="none" stroke="#d9679a" stroke-width="2" opacity="0.7"/>
            <circle cy="74" r="19" fill="#d9679a"/>
            <rect x="-16" y="113" width="32" height="6" rx="2" fill="#d9679a"/>
          </g>
        </svg>

        {/* Brand name */}
        <div
          style={{
            fontSize: '86px',
            fontWeight: 'bold',
            color: '#ffffff',
            letterSpacing: '-0.02em',
            marginBottom: '16px',
            fontFamily: 'serif',
          }}
        >
          Sarodha
        </div>

        {/* Tagline */}
        <div
          style={{
            fontSize: '32px',
            color: '#ffb3d9',
            textAlign: 'center',
            maxWidth: '900px',
            lineHeight: '1.4',
            fontFamily: 'sans-serif',
          }}
        >
          Hand-tied bouquets, same-day delivery in Bengaluru
        </div>

        {/* Bottom accent */}
        <div
          style={{
            position: 'absolute',
            bottom: '50px',
            display: 'flex',
            gap: '24px',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              fontSize: '22px',
              color: '#888',
              fontFamily: 'sans-serif',
            }}
          >
            🌸 Fresh flowers
          </div>
          <div
            style={{
              fontSize: '22px',
              color: '#666',
            }}
          >
            •
          </div>
          <div
            style={{
              fontSize: '22px',
              color: '#888',
              fontFamily: 'sans-serif',
            }}
          >
            📦 Same-day delivery
          </div>
          <div
            style={{
              fontSize: '22px',
              color: '#666',
            }}
          >
            •
          </div>
          <div
            style={{
              fontSize: '22px',
              color: '#888',
              fontFamily: 'sans-serif',
            }}
          >
            💐 Hand-tied
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
