import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getDomainConfig } from '@/lib/domain-config';

export function middleware(request: NextRequest) {
  const hostname = request.headers.get('host') || '';
  
  // Use Vercel's host if x-forwarded-host is present
  const forwardedHost = request.headers.get('x-forwarded-host');
  const finalHost = forwardedHost || hostname;

  // ── 301 Redirect www -> apex domain to consolidate canonical equity ──
  if (finalHost.startsWith('www.')) {
    const apexHost = finalHost.replace(/^www\./, '');
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.host = apexHost;
    redirectUrl.protocol = 'https:';
    return NextResponse.redirect(redirectUrl, 301);
  }

  // ── Get domain config for this host ──
  const cfg = getDomainConfig(finalHost);

  // ── Inject headers so Server Components can read them ──
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-arena-domain', finalHost);
  requestHeaders.set('x-arena-brand', cfg.brand);
  requestHeaders.set('x-arena-canonical', cfg.canonical);
  requestHeaders.set('x-arena-pathname', request.nextUrl.pathname);

  // ── Edge Personalization (Intent Extraction) ──
  const utmTerm = request.nextUrl.searchParams.get('utm_term');
  const utmCampaign = request.nextUrl.searchParams.get('utm_campaign');
  const intent = utmTerm || utmCampaign || '';
  requestHeaders.set('x-arena-intent', intent);

  const isPreview = finalHost.includes('vercel.app') || finalHost.includes('localhost');

  function applyDiscoveryHeaders(response: NextResponse) {
    response.headers.set('Vary', 'Accept, Host, Accept-Encoding');
    response.headers.set('X-Content-Type-Options', 'nosniff');
    if (isPreview) {
      response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet');
    } else {
      response.headers.set(
        'X-Robots-Tag',
        'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
      );
      response.headers.set(
        'Link',
        [
          `<${cfg.canonical}/llms.txt>; rel="alternate"; type="text/markdown"; title="LLM Context"`,
          `<${cfg.canonical}/rss.xml>; rel="alternate"; type="application/rss+xml"; title="RSS Feed"`,
          `<${cfg.canonical}/feed.xml>; rel="alternate"; type="application/atom+xml"; title="Atom Feed"`,
          `<${cfg.canonical}/feed.json>; rel="alternate"; type="application/feed+json"; title="JSON Feed"`,
          `<${cfg.canonical}/sitemap.xml>; rel="sitemap"; type="application/xml"`,
        ].join(', ')
      );
    }
    return response;
  }

  // ── Markdown for Agents (Accept: text/markdown Content Negotiation) ──
  const acceptHeader = (request.headers.get('accept') || '').toLowerCase();
  const pathname = request.nextUrl.pathname;
  const isNonHtmlRoute =
    pathname.endsWith('.xml') ||
    pathname.endsWith('.txt') ||
    pathname.endsWith('.json') ||
    pathname.endsWith('.png') ||
    pathname.endsWith('.ico') ||
    pathname.endsWith('.webmanifest') ||
    pathname.startsWith('/.well-known');

  if (acceptHeader.includes('text/markdown') && !isNonHtmlRoute) {
    const mdUrl = request.nextUrl.clone();
    mdUrl.pathname = '/api/markdown';
    mdUrl.searchParams.set('path', pathname);
    return applyDiscoveryHeaders(
      NextResponse.rewrite(mdUrl, {
        request: { headers: requestHeaders },
      })
    );
  }

  // ── Domain-based root routing ──
  if (request.nextUrl.pathname === '/') {
    if (cfg.primarySlug && cfg.primarySlug !== '/') {
      const url = request.nextUrl.clone();
      url.pathname = cfg.primarySlug;
      return applyDiscoveryHeaders(
        NextResponse.rewrite(url, {
          request: { headers: requestHeaders },
        })
      );
    }
  }

  return applyDiscoveryHeaders(
    NextResponse.next({
      request: { headers: requestHeaders },
    })
  );
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|assets).*)',
  ],
};
