import { MetadataRoute } from 'next';
import { headers } from 'next/headers';
import { getDomainConfig } from '@/lib/domain-config';

export default async function robots(): Promise<MetadataRoute.Robots> {
  let host = 'kohinoorthearena.in';
  try {
    const headersList = await headers();
    host = headersList.get('host') || 'kohinoorthearena.in';
  } catch {}
  const cfg = getDomainConfig(host);

  // ── Block ALL bots on Vercel preview / staging ──
  if (host.includes('vercel.app') || host.includes('localhost')) {
    return { rules: [{ userAgent: '*', disallow: '/' }] };
  }

  return {
    rules: [
      // ════════════════════════════════════════════════════
      // TIER 1: Google — Full privileged access
      // Allows JS/CSS rendering for Core Web Vitals scoring
      // ════════════════════════════════════════════════════
      {
        userAgent: 'Googlebot',
        allow: [
          '/',
          '/kohinoor-the-arena-pimpri',
          '/the-arena-pimpri',
          '/mahalaxmi-the-arena-pimpri',
          '/rss.xml',
          '/feed.xml',
          '/feed.json',
          '/sitemap.xml',
          '/llms.txt',
          '/llms-full.txt',
          '/_next/static/',
          '/_next/image/',
          '/assets/',
          '/api/og',
          '/api/favicon',
          '/api/ai-context',
        ],
        disallow: [
          '/api/lead',
          '/api/cron',
          '/api/test-email',
          '/api/google-index',
          '/api/health',
        ],
      },
      {
        userAgent: 'Google-InspectionTool',
        allow: ['/', '/_next/static/', '/_next/image/', '/assets/', '/api/og', '/api/favicon'],
        disallow: ['/api/lead', '/api/cron', '/api/test-email', '/api/google-index', '/api/health'],
      },
      {
        userAgent: 'Google-CloudVertexBot',
        allow: ['/', '/llms.txt', '/llms-full.txt', '/api/ai-context', '/rss.xml', '/feed.xml', '/feed.json'],
        disallow: ['/api/lead', '/api/cron', '/api/test-email', '/api/google-index', '/api/health'],
      },
      {
        userAgent: 'Googlebot-Image',
        allow: ['/', '/assets/', '/_next/image/', '/api/og', '/api/favicon'],
      },
      {
        userAgent: 'Googlebot-Video',
        allow: ['/'],
        disallow: ['/api/lead', '/api/cron'],
      },
      {
        userAgent: 'Googlebot-News',
        allow: ['/blog/'],
        disallow: ['/api/'],
      },
      // Google AdsBot & Mediapartners — needed for Google Ads Quality Score & Safe Browsing
      {
        userAgent: 'AdsBot-Google',
        allow: ['/'],
        disallow: ['/api/lead', '/api/cron'],
      },
      {
        userAgent: 'AdsBot-Google-Mobile',
        allow: ['/'],
        disallow: ['/api/lead', '/api/cron'],
      },
      {
        userAgent: 'Mediapartners-Google',
        allow: ['/'],
        disallow: ['/api/lead', '/api/cron'],
      },

      // ════════════════════════════════════════════════════
      // TIER 2: Major Global Search Engines
      // ════════════════════════════════════════════════════
      {
        userAgent: 'bingbot',
        allow: ['/', '/api/og', '/api/favicon'],
        disallow: ['/api/lead', '/api/cron', '/api/test-email', '/_next/'],
      },
      {
        userAgent: 'Slurp',          // Yahoo Search
        allow: '/',
        disallow: ['/api/', '/_next/'],
      },
      {
        userAgent: 'DuckDuckBot',    // DuckDuckGo
        allow: '/',
        disallow: ['/api/', '/_next/'],
      },
      {
        userAgent: 'Baiduspider',    // Baidu (China)
        allow: '/',
        disallow: ['/api/', '/_next/'],
      },
      {
        userAgent: 'YandexBot',      // Yandex (Russia, CIS)
        allow: ['/', '/api/og', '/api/favicon'],
        disallow: ['/api/lead', '/api/cron', '/_next/'],
      },
      {
        userAgent: 'Applebot',       // Siri / Spotlight / Apple Maps
        allow: '/',
        disallow: ['/api/', '/_next/'],
      },
      {
        userAgent: 'Teoma',          // Ask.com
        allow: '/',
        disallow: ['/api/', '/_next/'],
      },
      {
        userAgent: 'Sogou',          // Sogou (China #2)
        allow: '/',
        disallow: ['/api/', '/_next/'],
      },

      // ════════════════════════════════════════════════════
      // TIER 3: Social / Rich Preview Crawlers
      // Must be allowed so OG cards render on WhatsApp/LinkedIn
      // ════════════════════════════════════════════════════
      {
        userAgent: 'facebookexternalhit',
        allow: ['/', '/api/og', '/api/favicon', '/assets/'],
        disallow: ['/api/lead', '/api/cron'],
      },
      {
        userAgent: 'Twitterbot',
        allow: ['/', '/api/og', '/api/favicon', '/assets/'],
        disallow: ['/api/lead', '/api/cron'],
      },
      {
        userAgent: 'LinkedInBot',
        allow: ['/', '/api/og', '/api/favicon', '/assets/'],
        disallow: ['/api/lead', '/api/cron'],
      },
      {
        userAgent: 'WhatsApp',
        allow: ['/', '/api/og', '/api/favicon', '/assets/'],
        disallow: ['/api/lead', '/api/cron'],
      },

      // ════════════════════════════════════════════════════
      // TIER 4: AI Search Engines, Answer Engines & Agentic Browsing
      // Full prioritized indexing for ChatGPT Search, Perplexity, Claude,
      // Google Gemini / SGE, Apple Intelligence, DeepSeek, and Meta AI
      // ════════════════════════════════════════════════════
      ...[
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
      ].map((bot) => ({
        userAgent: bot,
        allow: [
          '/',
          '/kohinoor-the-arena-pimpri',
          '/the-arena-pimpri',
          '/mahalaxmi-the-arena-pimpri',
          '/llms.txt',
          '/llms-full.txt',
          '/rss.xml',
          '/feed.xml',
          '/feed.json',
          '/sitemap.xml',
          '/api/ai-context',
          '/api/og',
          '/api/favicon',
          '/assets/',
          '/_next/static/',
          '/_next/image/',
        ],
        disallow: [
          '/api/lead',
          '/api/cron',
          '/api/test-email',
          '/api/google-index',
          '/api/health',
        ],
      })),

      // ════════════════════════════════════════════════════
      // TIER 5: BLOCK — Unverified Data Scrapers (content theft)
      // ════════════════════════════════════════════════════
      { userAgent: 'CCBot',           disallow: '/' },
      { userAgent: 'Bytespider',      disallow: '/' },
      { userAgent: 'PetalBot',        disallow: '/' },
      { userAgent: 'omgili',          disallow: '/' },
      { userAgent: 'Diffbot',         disallow: '/' },
      { userAgent: 'ImagesiftBot',    disallow: '/' },

      // ════════════════════════════════════════════════════
      // TIER 5: BLOCK — Aggressive SEO crawlers (quota thieves)
      // ════════════════════════════════════════════════════
      { userAgent: 'AhrefsBot',       disallow: '/' },
      { userAgent: 'SemrushBot',      disallow: '/' },
      { userAgent: 'DotBot',          disallow: '/' },
      { userAgent: 'MJ12bot',         disallow: '/' },
      { userAgent: 'DataForSeoBot',   disallow: '/' },
      { userAgent: 'BLEXBot',         disallow: '/' },
      { userAgent: 'MegaIndex',       disallow: '/' },
      { userAgent: 'SEOkicks',        disallow: '/' },
      { userAgent: 'Screaming Frog SEO Spider', disallow: '/' },

      // ════════════════════════════════════════════════════
      // TIER 6: Default — Allow good bots, block internals
      // ════════════════════════════════════════════════════
      {
        userAgent: '*',
        allow: ['/', '/rss.xml', '/feed.xml', '/feed.json', '/llms.txt', '/llms-full.txt', '/api/og', '/api/favicon'],
        disallow: [
          '/api/lead',
          '/api/cron',
          '/api/test-email',
          '/api/google-index',
          '/api/health',
          '/_next/',
        ],
      },
    ],
    sitemap: [
      cfg.sitemapUrl,
    ],
    host: cfg.canonical,
  };
}
