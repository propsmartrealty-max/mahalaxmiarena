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
            borderRadius: '10px',
          }}
        >
          <svg width="36" height="36" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <g transform="matrix(1.05 0 0 1.05 11.5 -3)">
              <rect y="19.01" width="73.31" height="73.32" rx="10" fill="#EF412F" />
              <path fill="#FFFFFF" d="M28.36,66.48l27.83,14.27c2.16,1.11,4.8.26,5.91-1.9,1.11-2.15.26-4.8-1.9-5.9l-27.83-14.27c-2.16-1.1-4.8-.25-5.91,1.9-1.1,2.16-.25,4.81,1.9,5.91" />
              <path fill="#FFFFFF" d="M31.16,3.18L10.21,75.72c-.54,1.88.22,3.89,1.89,4.93,1.66,1.04,3.81.85,5.27-.46l43.77-39.43c1.8-1.62,1.95-4.4.32-6.2-1.62-1.8-4.4-1.95-6.2-.32l-32.35,29.15L39.59,5.61c.67-2.33-.67-4.77-3-5.44-2.33-.67-4.76.67-5.43,3" />
            </g>
          </svg>
        </div>
      ),
      {
        width: 48,
        height: 48,
        headers: {
          'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
        },
      }
    );
  }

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
          borderRadius: '10px',
          border: '1.5px solid rgba(215, 175, 62, 0.5)',
        }}
      >
        <span
          style={{
            fontSize: '26px',
            fontWeight: 900,
            color: '#F5D77F',
            fontFamily: 'serif',
            lineHeight: 1,
          }}
        >
          M
        </span>
      </div>
    ),
    {
      width: 48,
      height: 48,
      headers: {
        'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
      },
    }
  );
}
