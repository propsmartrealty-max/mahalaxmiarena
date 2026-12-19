import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getDomainConfig } from '@/lib/domain-config';
import { getPSEOPageData } from '@/lib/pseo-data';
import { getPostBySlug, getBlogPosts } from '@/lib/blog';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  let host = 'kohinoorthearena.in';
  try {
    const headersList = await headers();
    host = headersList.get('x-forwarded-host') || headersList.get('host') || 'kohinoorthearena.in';
  } catch {}

  const cfg = getDomainConfig(host);
  const rawPath = request.nextUrl.searchParams.get('path') || '/';
  const pathname = rawPath === '/' ? cfg.primarySlug : rawPath;
  const cleanSlug = pathname.replace(/^\/+|\/+$/g, '');
  const canonicalUrl = rawPath === '/' ? cfg.canonical : `${cfg.canonical}/${cleanSlug}`;

  let markdown = '';

  // 1. Blog Post
  if (cleanSlug.startsWith('blog/')) {
    const postSlug = cleanSlug.slice('blog/'.length);
    const post = getPostBySlug(postSlug);
    if (post) {
      markdown = `# ${post.title}

> ${post.description}

- **Published**: ${post.date || '2026'}
- **Source**: ${cfg.projectName} (${canonicalUrl})
- **MahaRERA**: ${cfg.mahaRera}

---

${post.content}
`;
    }
  } else if (cleanSlug === 'blog') {
    const posts = getBlogPosts();
    markdown = `# ${cfg.projectName} — Real Estate Insights & PCMC Market Blog

> Expert guides on Pimpri-Chinchwad luxury real estate, sports townships, MahaRERA compliance, and NRI property investment.

${posts
  .map(
    (p) => `## [${p.title}](${cfg.canonical}/blog/${p.slug})
${p.description}
`
  )
  .join('\n')}
`;
  }

  // 2. Dynamic pSEO Page
  if (!markdown && cleanSlug && !cleanSlug.includes('/')) {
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

## Book a VIP Site Visit
- **Phone**: ${cfg.contactPhone}
- **Website**: ${canonicalUrl}
`;
    }
  }

  // 3. Default / Pillar Pages (Home, The Arena Pimpri, Kohinoor The Arena Pimpri, Mahalaxmi The Arena Pimpri, Intent subpages)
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

  return new NextResponse(markdown, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Vary': 'Accept, Host, Accept-Encoding',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
      'X-Robots-Tag': 'index, follow',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
