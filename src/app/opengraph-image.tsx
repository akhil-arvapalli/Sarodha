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
          backgroundImage: 'radial-gradient(circle at 25% 25%, rgba(255, 182, 193, 0.1) 0%, transparent 50%), radial-gradient(circle at 75% 75%, rgba(255, 192, 203, 0.1) 0%, transparent 50%)',
        }}
      >
        {/* Logo/Icon area */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '40px',
          }}
        >
          {/* Lotus flower representation */}
          <div
            style={{
              width: '180px',
              height: '180px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, #ffd6e8 0%, #ff8fb8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 20px 60px rgba(255, 143, 184, 0.4)',
            }}
          >
            <div
              style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, #ffe680 0%, #ffd054 100%)',
              }}
            />
          </div>
        </div>

        {/* Brand name */}
        <div
          style={{
            fontSize: '96px',
            fontWeight: 'bold',
            color: '#ffffff',
            letterSpacing: '-0.02em',
            marginBottom: '20px',
            fontFamily: 'serif',
          }}
        >
          Sarodha
        </div>

        {/* Tagline */}
        <div
          style={{
            fontSize: '36px',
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
            bottom: '60px',
            display: 'flex',
            gap: '20px',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              fontSize: '24px',
              color: '#888',
              fontFamily: 'sans-serif',
            }}
          >
            🌸 Fresh flowers
          </div>
          <div
            style={{
              fontSize: '24px',
              color: '#888',
            }}
          >
            •
          </div>
          <div
            style={{
              fontSize: '24px',
              color: '#888',
              fontFamily: 'sans-serif',
            }}
          >
            📦 Same-day delivery
          </div>
          <div
            style={{
              fontSize: '24px',
              color: '#888',
            }}
          >
            •
          </div>
          <div
            style={{
              fontSize: '24px',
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
