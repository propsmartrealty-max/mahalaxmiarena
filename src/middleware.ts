import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getDomainConfig } from '@/lib/domain-config';
import { getPSEOPageData } from '@/lib/pseo-data';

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
    const resolvedPath = pathname === '/' ? cfg.primarySlug : pathname;
    const cleanSlug = resolvedPath.replace(/^\/+|\/+$/g, '');
    const canonicalUrl = pathname === '/' ? cfg.canonical : `${cfg.canonical}/${cleanSlug}`;

    let markdown = '';
    if (cleanSlug && !cleanSlug.includes('/')) {
      const pseo = getPSEOPageData(cleanSlug);
      if (pseo) {
        markdown = `# ${pseo.h1}

> ${pseo.description}

## Quick Facts
- **Project**: ${cfg.projectName} (The Arena Pimpri)
- **Developers**: ${cfg.brand} & ${cfg.coDevName} (JV with Agarwal Sukhwani Associates)
- **Configuration**: ${pseo.bhk}
- **Starting Price**: ₹${pseo.price}*
- **Micro-Market / Location**: ${pseo.location}
- **Sports Ecosystem**: ${cfg.projectConfig.sportsSqFt} Sq.Ft. Managed by ${cfg.projectConfig.managedBy}
- **MahaRERA Registration**: ${cfg.mahaRera}
- **Canonical URL**: ${canonicalUrl}

## Connectivity
- **PCMC Metro Station**: 2.4 km (5 mins)
- **Kohinoor World Towers (KWT)**: 2.0 km (4 mins)
- **Pimpri Railway Station**: 2.8 km
- **Hinjewadi IT Park**: 9.9 km (15 mins via NH-48)

## Contact & VIP Site Visit
- **Phone**: ${cfg.contactPhone}
- **Website**: ${canonicalUrl}
`;
      }
    }

    if (!markdown) {
      const segments = cleanSlug.split('/').filter(Boolean);
      const intentLabel =
        segments.length > 1
          ? ` — ${segments[1].replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}`
          : '';
      const pageTitle =
        cleanSlug === 'the-arena-pimpri' || segments[0] === 'the-arena-pimpri'
          ? `The Arena Pimpri${intentLabel}`
          : `${cfg.projectName} Pimpri${intentLabel}`;

      markdown = `# ${pageTitle}

> ${cfg.description}

## Project Overview
- **Official Name**: ${cfg.projectName} (also searched as **The Arena Pimpri**, **Kohinoor The Arena Pimpri**, **Mahalaxmi The Arena Pimpri**)
- **Developers**: ${cfg.brand} & ${cfg.coDevName} (Joint Venture with Agarwal Sukhwani Associates)
- **MahaRERA Registration**: ${cfg.mahaRera}
- **Land Parcel**: 20 Acres Integrated Sports Township in ${cfg.address.locality}, ${cfg.address.city}
- **Towers & Scale**: ${cfg.projectConfig.towers} High-Rise Towers (34 Storeys), ~${cfg.projectConfig.units} Luxury Residences
- **Sports Ecosystem**: ${cfg.projectConfig.sportsSqFt} Sq.Ft. Managed by ${cfg.projectConfig.managedBy}
- **Possession**: ${cfg.projectConfig.possessionYear} onwards
- **Canonical URL**: ${canonicalUrl}

## Residences & Pricing
| Configuration | Carpet Area | Starting Price |
| --- | --- | --- |
| 2 BHK Smart Residences | 830 – 890 Sq.Ft. | ${cfg.projectConfig.startingPrice}* |
| 3 BHK Luxury Residences | 1,150 – 1,420 Sq.Ft. | ₹1.75 Cr* |
| 4 BHK Grand Residences & Sky Penthouses | 1,850 – 2,600 Sq.Ft. | ${cfg.projectConfig.topPrice}* |

## Key Sports & Wellness Amenities (ARENA CLUB)
- FIFA-standard football turf & professional cricket pitch with nets
- Floodlit tennis courts, dedicated padel courts, pickleball & basketball courts
- Olympic-length infinity swimming pool & 1,787 sq.ft. cardio gymnasium
- Indoor badminton & squash arenas, Japanese forest bathing garden & Zen zones

## Location & Connectivity
- **PCMC Metro Station**: 2.4 km (5 minutes)
- **Kohinoor World Towers (KWT)**: 2.0 km (4 minutes)
- **Pimpri Railway Station**: 2.8 km
- **Hinjewadi IT Park**: 9.9 km (15 minutes via Old Mumbai-Pune Highway)
- **Aditya Birla Memorial Hospital**: 4.1 km

## Machine-Readable Resources
- [LLMs Summary](${cfg.canonical}/llms.txt)
- [Full Knowledge Base](${cfg.canonical}/llms-full.txt)
- [WebMCP AI Context JSON](${cfg.canonical}/api/ai-context)
- [RSS Feed](${cfg.canonical}/rss.xml) | [Atom Feed](${cfg.canonical}/feed.xml) | [JSON Feed](${cfg.canonical}/feed.json)
- [Sitemap](${cfg.canonical}/sitemap.xml)

## Contact & VIP Site Visit
- **Sales Advisory**: ${cfg.contactPhone}
- **Address**: ${cfg.address.street}, ${cfg.address.locality}, ${cfg.address.city}, ${cfg.address.region} ${cfg.address.postalCode}
`;
    }

    const mdResponse = new NextResponse(markdown, {
      status: 200,
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Vary': 'Accept, Host, Accept-Encoding',
        'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
      },
    });
    return applyDiscoveryHeaders(mdResponse);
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
