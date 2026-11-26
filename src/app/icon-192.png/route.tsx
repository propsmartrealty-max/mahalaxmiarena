import { ImageResponse } from 'next/og';
import { headers } from 'next/headers';
import { getDomainConfig } from '@/lib/domain-config';

export async function GET() {
  const headersList = await headers();
  const host = headersList.get('host') || '';
  const cfg = getDomainConfig(host);
  const isKohinoor = cfg.brand.toLowerCase().includes('kohinoor');

  if (isKohinoor) {
    return new ImageResponse(
      (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #0D0818 0%, #170e28 100%)',
            borderRadius: '40px',
          }}
        >
          <div
            style={{
              width: '140px',
              height: '140px',
              backgroundColor: '#EF412F',
              borderRadius: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(239, 65, 47, 0.4)',
            }}
          >
            <span
              style={{
                fontSize: '92px',
                fontWeight: 900,
                color: '#FFFFFF',
                fontFamily: 'sans-serif',
                lineHeight: 1,
                marginLeft: '6px',
              }}
            >
              K
            </span>
          </div>
        </div>
      ),
      {
        width: 192,
        height: 192,
        headers: {
          'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
        },
      }
    );
  }

  // Mahalaxmi
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #0D0818 0%, #1c102c 100%)',
          borderRadius: '40px',
          border: '4px solid rgba(215, 175, 62, 0.4)',
        }}
      >
        <div
          style={{
            width: '136px',
            height: '136px',
            borderRadius: '20px',
            background: 'linear-gradient(135deg, rgba(215, 175, 62, 0.15) 0%, rgba(215, 175, 62, 0.05) 100%)',
            border: '2px solid rgba(215, 175, 62, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(215, 175, 62, 0.25)',
          }}
        >
          <span
            style={{
              fontSize: '84px',
              fontWeight: 900,
              color: '#F5D77F',
              fontFamily: 'sans-serif',
              lineHeight: 1,
              textShadow: '0 2px 10px rgba(215, 175, 62, 0.5)',
            }}
          >
            M
          </span>
        </div>
      </div>
    ),
    {
      width: 192,
      height: 192,
      headers: {
        'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
      },
    }
  );
}
