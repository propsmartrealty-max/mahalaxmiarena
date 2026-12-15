import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getDomainConfig } from '@/lib/domain-config';

export const dynamic = 'force-dynamic';

const AI_FETCHER_BOTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-Web',
  'Claude-User',
  'Claude-SearchBot',
  'anthropic-ai',
  'PerplexityBot',
  'Perplexity-User',
  'Applebot-Extended',
  'Google-Extended',
  'GoogleOther',
  'cohere-ai',
  'Meta-ExternalAgent',
  'Meta-ExternalFetcher',
  'meta-externalfetcher',
  'FacebookBot',
  'DeepSeekBot',
  'MistralAI-User',
  'GrokBot',
  'xAI-Bot',
  'Amazonbot',
  'YouBot',
  'DuckAssistBot',
];

const BLOCKED_SCRAPERS = [
  'CCBot',
  'Bytespider',
  'PetalBot',
  'omgili',
  'Diffbot',
  'ImagesiftBot',
  'AhrefsBot',
  'SemrushBot',
  'DotBot',
  'MJ12bot',
  'DataForSeoBot',
  'BLEXBot',
  'MegaIndex',
  'SEOkicks',
  'Screaming Frog SEO Spider',
];

export async function GET() {
  let host = 'kohinoorthearena.in';
  try {
    const headersList = await headers();
    host = headersList.get('host') || 'kohinoorthearena.in';
  } catch {}
  const cfg = getDomainConfig(host);

  if (host.includes('vercel.app') || host.includes('localhost')) {
    const previewRobots = `User-agent: *
Content-Signal: ai-train=no, search=no, ai-input=no
Disallow: /
`;
    return new NextResponse(previewRobots, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }

  const lines: string[] = [
    '# Content Signals (https://contentsignals.org/)',
    '# Explicitly permit search indexing, AI input/grounding, and AI model visibility for Kohinoor The Arena Pimpri',
    '',
    'User-Agent: Googlebot',
    'Content-Signal: ai-train=yes, search=yes, ai-input=yes',
    'Allow: /',
    'Allow: /kohinoor-the-arena-pimpri',
    'Allow: /the-arena-pimpri',
    'Allow: /mahalaxmi-the-arena-pimpri',
    'Allow: /rss.xml',
    'Allow: /feed.xml',
    'Allow: /feed.json',
    'Allow: /sitemap.xml',
    'Allow: /llms.txt',
    'Allow: /llms-full.txt',
    'Allow: /_next/static/',
    'Allow: /_next/image/',
    'Allow: /assets/',
    'Allow: /api/og',
    'Allow: /api/favicon',
    'Allow: /api/ai-context',
    'Disallow: /api/lead',
    'Disallow: /api/cron',
    'Disallow: /api/test-email',
    'Disallow: /api/google-index',
    'Disallow: /api/health',
    '',
    'User-Agent: Google-InspectionTool',
    'Allow: /',
    'Allow: /_next/static/',
    'Allow: /_next/image/',
    'Allow: /assets/',
    'Allow: /api/og',
    'Allow: /api/favicon',
    'Disallow: /api/lead',
    'Disallow: /api/cron',
    'Disallow: /api/test-email',
    'Disallow: /api/google-index',
    'Disallow: /api/health',
    '',
    'User-Agent: Google-CloudVertexBot',
    'Content-Signal: ai-train=yes, search=yes, ai-input=yes',
    'Allow: /',
    'Allow: /llms.txt',
    'Allow: /llms-full.txt',
    'Allow: /api/ai-context',
    'Allow: /rss.xml',
    'Allow: /feed.xml',
    'Allow: /feed.json',
    'Disallow: /api/lead',
    'Disallow: /api/cron',
    'Disallow: /api/test-email',
    'Disallow: /api/google-index',
    'Disallow: /api/health',
    '',
    'User-Agent: Googlebot-Image',
    'Allow: /',
    'Allow: /assets/',
    'Allow: /_next/image/',
    'Allow: /api/og',
    'Allow: /api/favicon',
    '',
    'User-Agent: Googlebot-Video',
    'Allow: /',
    'Disallow: /api/lead',
    'Disallow: /api/cron',
    '',
    'User-Agent: Googlebot-News',
    'Allow: /blog/',
    'Disallow: /api/',
    '',
    'User-Agent: AdsBot-Google',
    'Allow: /',
    'Disallow: /api/lead',
    'Disallow: /api/cron',
    '',
    'User-Agent: AdsBot-Google-Mobile',
    'Allow: /',
    'Disallow: /api/lead',
    'Disallow: /api/cron',
    '',
    'User-Agent: Mediapartners-Google',
    'Allow: /',
    'Disallow: /api/lead',
    'Disallow: /api/cron',
    '',
    'User-Agent: bingbot',
    'Content-Signal: ai-train=yes, search=yes, ai-input=yes',
    'Allow: /',
    'Allow: /api/og',
    'Allow: /api/favicon',
    'Disallow: /api/lead',
    'Disallow: /api/cron',
    'Disallow: /api/test-email',
    'Disallow: /_next/',
    '',
  ];

  for (const bot of ['Slurp', 'DuckDuckBot', 'Baiduspider', 'YandexBot', 'Applebot', 'Teoma', 'Sogou']) {
    lines.push(
      `User-Agent: ${bot}`,
      'Allow: /',
      'Disallow: /api/',
      'Disallow: /_next/',
      ''
    );
  }

  for (const bot of ['facebookexternalhit', 'Twitterbot', 'LinkedInBot', 'WhatsApp']) {
    lines.push(
      `User-Agent: ${bot}`,
      'Allow: /',
      'Allow: /api/og',
      'Allow: /api/favicon',
      'Allow: /assets/',
      'Disallow: /api/lead',
      'Disallow: /api/cron',
      ''
    );
  }

  for (const bot of AI_FETCHER_BOTS) {
    lines.push(
      `User-Agent: ${bot}`,
      'Content-Signal: ai-train=yes, search=yes, ai-input=yes',
      'Allow: /',
      'Allow: /kohinoor-the-arena-pimpri',
      'Allow: /the-arena-pimpri',
      'Allow: /mahalaxmi-the-arena-pimpri',
      'Allow: /llms.txt',
      'Allow: /llms-full.txt',
      'Allow: /rss.xml',
      'Allow: /feed.xml',
      'Allow: /feed.json',
      'Allow: /sitemap.xml',
      'Allow: /api/ai-context',
      'Allow: /api/og',
      'Allow: /api/favicon',
      'Allow: /assets/',
      'Allow: /_next/static/',
      'Allow: /_next/image/',
      'Disallow: /api/lead',
      'Disallow: /api/cron',
      'Disallow: /api/test-email',
      'Disallow: /api/google-index',
      'Disallow: /api/health',
      ''
    );
  }

  for (const bot of BLOCKED_SCRAPERS) {
    lines.push(
      `User-Agent: ${bot}`,
      'Content-Signal: ai-train=no, search=no, ai-input=no',
      'Disallow: /',
      ''
    );
  }

  lines.push(
    'User-Agent: *',
    'Content-Signal: ai-train=yes, search=yes, ai-input=yes',
    'Allow: /',
    'Allow: /rss.xml',
    'Allow: /feed.xml',
    'Allow: /feed.json',
    'Allow: /llms.txt',
    'Allow: /llms-full.txt',
    'Allow: /api/og',
    'Allow: /api/favicon',
    'Disallow: /api/lead',
    'Disallow: /api/cron',
    'Disallow: /api/test-email',
    'Disallow: /api/google-index',
    'Disallow: /api/health',
    'Disallow: /_next/',
    '',
    `Host: ${cfg.canonical}`,
    `Sitemap: ${cfg.sitemapUrl}`,
    ''
  );

  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
      'X-Robots-Tag': 'index, follow',
    },
  });
}
