import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getDomainConfig } from '@/lib/domain-config';
import { getBlogPosts } from '@/lib/blog';

export const dynamic = 'force-dynamic';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  let host = 'kohinoorthearena.in';
  try {
    const headersList = await headers();
    host = headersList.get('host') || 'kohinoorthearena.in';
  } catch {}
  const cfg = getDomainConfig(host);
  const baseUrl = cfg.canonical;
  const now = new Date().toUTCString();
  const posts = getBlogPosts();

  const pillarItems = [
    {
      title: `Kohinoor The Arena Pimpri — Luxury 2, 3 & 4 BHK Sports Township`,
      link: `${baseUrl}/kohinoor-the-arena-pimpri`,
      description: `Official Kohinoor The Arena Pimpri (The Arena Pimpri) hub: 11 high-rise 34-storey towers, 80,000 sq.ft. ARENA CLUB sports ecosystem, starting ₹1.20 Cr. MahaRERA ${cfg.mahaRera}.`,
      pubDate: now,
      category: 'Kohinoor The Arena Pimpri',
    },
    {
      title: `The Arena Pimpri — Official Project Overview, Pricing & Floor Plans`,
      link: `${baseUrl}/the-arena-pimpri`,
      description: `Explore The Arena Pimpri by Kohinoor Group & Mahalaxmi Group. 2, 3 & 4 BHK residences 2.4 km from PCMC Metro Station and 2 km from Kohinoor World Towers.`,
      pubDate: now,
      category: 'The Arena Pimpri',
    },
    {
      title: `Kohinoor The Arena Pimpri Price List, Cost Sheet & Payment Plans`,
      link: `${baseUrl}/kohinoor-the-arena-pimpri/price`,
      description: `Latest all-inclusive price list for 2 BHK (₹1.20 Cr*), 3 BHK (₹1.75 Cr*), and 4 BHK Sky Penthouses (₹2.95 Cr*) at Kohinoor The Arena Pimpri.`,
      pubDate: now,
      category: 'Pricing & Floor Plans',
    },
    {
      title: `Mahalaxmi The Arena Pimpri — Joint Venture Luxury Residences`,
      link: `${baseUrl}/mahalaxmi-the-arena-pimpri`,
      description: `Mahalaxmi The Arena Pimpri: 20-acre active sports township in Pimpri-Chinchwad, Pune with ARENA CLUB management and MahaRERA ${cfg.mahaRera}.`,
      pubDate: now,
      category: 'Mahalaxmi The Arena Pimpri',
    },
  ];

  const blogItems = posts.map((post) => ({
    title: post.title,
    link: `${baseUrl}/blog/${post.slug}`,
    description: post.description,
    pubDate: post.date ? new Date(post.date).toUTCString() : now,
    category: 'Pune Real Estate',
  }));

  const allItems = [...pillarItems, ...blogItems];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(cfg.title)}</title>
    <link>${escapeXml(baseUrl)}</link>
    <description>${escapeXml(cfg.description)}</description>
    <language>en-in</language>
    <lastBuildDate>${now}</lastBuildDate>
    <pubDate>${now}</pubDate>
    <ttl>60</ttl>
    <atom:link href="${escapeXml(baseUrl)}/rss.xml" rel="self" type="application/rss+xml" />
    <image>
      <url>${escapeXml(cfg.ogImage)}</url>
      <title>${escapeXml(cfg.arenaName)}</title>
      <link>${escapeXml(baseUrl)}</link>
    </image>
${allItems
  .map(
    (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.link)}</link>
      <guid isPermaLink="true">${escapeXml(item.link)}</guid>
      <description>${escapeXml(item.description)}</description>
      <category>${escapeXml(item.category)}</category>
      <dc:creator>${escapeXml(cfg.brand)}</dc:creator>
      <pubDate>${item.pubDate}</pubDate>
    </item>`
  )
  .join('\n')}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
      'X-Robots-Tag': 'index, follow',
    },
  });
}
