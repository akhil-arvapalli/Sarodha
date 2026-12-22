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
          background: 'linear-gradient(135deg, #ee7fb8 0%, #d9679a 50%, #c94681 100%)',
        }}
      >
        {/* Decorative lotus outline */}
        <div
          style={{
            position: 'absolute',
            top: '80px',
            width: '300px',
            height: '300px',
            borderRadius: '50%',
            border: '3px solid rgba(255, 255, 255, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: '240px',
              height: '240px',
              borderRadius: '50%',
              border: '2px solid rgba(255, 255, 255, 0.2)',
            }}
          />
        </div>

        {/* Lotus icon simplified */}
        <svg
          viewBox="0 0 200 200"
          width="220"
          height="220"
          style={{
            marginBottom: '20px',
            filter: 'drop-shadow(0 10px 30px rgba(0, 0, 0, 0.2))',
          }}
        >
          {/* Lotus outline petals */}
          <g transform="translate(100, 70)" stroke="#ffffff" stroke-width="4" fill="rgba(255,255,255,0.15)" stroke-linecap="round">
            <path d="M 0,-30 Q -6,-16 -4,-2 Q -2,4 0,6 Q 2,4 4,-2 Q 6,-16 0,-30 Z"/>
            <path d="M -6,-28 Q -16,-22 -22,-11 Q -24,0 -18,8"/>
            <path d="M -20,-21 Q -32,-18 -40,-6 Q -44,4 -38,14"/>
            <path d="M -34,-11 Q -48,-8 -58,4 Q -62,14 -56,22"/>
            <path d="M 6,-28 Q 16,-22 22,-11 Q 24,0 18,8"/>
            <path d="M 20,-21 Q 32,-18 40,-6 Q 44,4 38,14"/>
            <path d="M 34,-11 Q 48,-8 58,4 Q 62,14 56,22"/>
          </g>
          
          {/* Veena simplified */}
          <g transform="translate(100, 100)">
            <circle cy="-12" r="11" fill="#ffffff" opacity="0.9"/>
            <rect x="-3" y="-24" width="6" height="56" rx="3" fill="#ffffff" opacity="0.9"/>
            <ellipse cy="36" rx="20" ry="23" fill="#ffffff" opacity="0.9"/>
            <circle cy="34" r="7" fill="rgba(201, 70, 129, 0.8)"/>
          </g>
        </svg>

        {/* Brand name */}
        <div
          style={{
            fontSize: '82px',
            fontWeight: 'bold',
            color: '#ffffff',
            letterSpacing: '-0.01em',
            marginBottom: '12px',
            fontFamily: 'serif',
            textShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          }}
        >
          Sarodha
        </div>

        {/* Tagline */}
        <div
          style={{
            fontSize: '30px',
            color: 'rgba(255, 255, 255, 0.95)',
            textAlign: 'center',
            maxWidth: '900px',
            lineHeight: '1.4',
            fontFamily: 'sans-serif',
            textShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          }}
        >
          Hand-tied bouquets, same-day delivery in Bengaluru
        </div>

        {/* Bottom accent */}
        <div
          style={{
            position: 'absolute',
            bottom: '45px',
            display: 'flex',
            gap: '24px',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              fontSize: '20px',
              color: 'rgba(255, 255, 255, 0.9)',
              fontFamily: 'sans-serif',
            }}
          >
            🌸 Fresh flowers
          </div>
          <div
            style={{
              fontSize: '20px',
              color: 'rgba(255, 255, 255, 0.5)',
            }}
          >
            •
          </div>
          <div
            style={{
              fontSize: '20px',
              color: 'rgba(255, 255, 255, 0.9)',
              fontFamily: 'sans-serif',
            }}
          >
            📦 Same-day delivery
          </div>
          <div
            style={{
              fontSize: '20px',
              color: 'rgba(255, 255, 255, 0.5)',
            }}
          >
            •
          </div>
          <div
            style={{
              fontSize: '20px',
              color: 'rgba(255, 255, 255, 0.9)',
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
