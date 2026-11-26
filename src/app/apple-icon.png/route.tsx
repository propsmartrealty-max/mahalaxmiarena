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
          }}
        >
          <div
            style={{
              width: '130px',
              height: '130px',
              backgroundColor: '#EF412F',
              borderRadius: '22px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 20px rgba(239, 65, 47, 0.4)',
            }}
          >
            <span
              style={{
                fontSize: '84px',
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
        width: 180,
        height: 180,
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
          border: '4px solid rgba(215, 175, 62, 0.4)',
        }}
      >
        <div
          style={{
            width: '124px',
            height: '124px',
            borderRadius: '18px',
            background: 'linear-gradient(135deg, rgba(215, 175, 62, 0.15) 0%, rgba(215, 175, 62, 0.05) 100%)',
            border: '2px solid rgba(215, 175, 62, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 20px rgba(215, 175, 62, 0.25)',
          }}
        >
          <span
            style={{
              fontSize: '76px',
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
      width: 180,
      height: 180,
      headers: {
        'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
      },
    }
  );
}
