import { MetadataRoute } from 'next';
import { headers } from 'next/headers';
import { getDomainConfig } from '@/lib/domain-config';

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const headersList = await headers();
  const host = headersList.get('host') || 'kohinoorthearena.in';
  const cfg = getDomainConfig(host);

  return {
    name: `${cfg.projectName} by ${cfg.brand}`,
    short_name: cfg.arenaName,
    description: cfg.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#0D0818',
    theme_color: '#0D0818',
    icons: [
      {
        src: '/favicon.ico',
        sizes: '48x48',
        type: 'image/x-icon',
      },
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/api/favicon',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
