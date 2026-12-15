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
  const nowIso = new Date().toISOString();
  const posts = getBlogPosts();

  const entries = [
    {
      id: `${baseUrl}/kohinoor-the-arena-pimpri`,
      title: `Kohinoor The Arena Pimpri — Luxury 2, 3 & 4 BHK Sports Township`,
      summary: `Official Kohinoor The Arena Pimpri hub: 11 towers, 80,000 sq.ft. ARENA CLUB sports ecosystem, starting ₹1.20 Cr. MahaRERA ${cfg.mahaRera}.`,
      updated: nowIso,
    },
    {
      id: `${baseUrl}/the-arena-pimpri`,
      title: `The Arena Pimpri — Official Masterplan, Floor Plans & Pricing`,
      summary: `The Arena Pimpri by Kohinoor Group & Mahalaxmi Group near PCMC Metro Station (2.4 km) and Kohinoor World Towers (2 km).`,
      updated: nowIso,
    },
    {
      id: `${baseUrl}/kohinoor-the-arena-pimpri/floor-plan`,
      title: `Kohinoor The Arena Pimpri Floor Plans & Carpet Areas`,
      summary: `2 BHK (830–890 sq.ft.), 3 BHK (1,150–1,420 sq.ft.), and 4 BHK Sky Penthouses (1,850–2,600 sq.ft.) at Kohinoor The Arena Pimpri.`,
      updated: nowIso,
    },
    ...posts.map((post) => ({
      id: `${baseUrl}/blog/${post.slug}`,
      title: post.title,
      summary: post.description,
      updated: post.date ? new Date(post.date).toISOString() : nowIso,
    })),
  ];

  const atom = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(cfg.title)}</title>
  <subtitle>${escapeXml(cfg.description)}</subtitle>
  <link href="${escapeXml(baseUrl)}/feed.xml" rel="self" type="application/atom+xml" />
  <link href="${escapeXml(baseUrl)}/" rel="alternate" type="text/html" />
  <id>${escapeXml(baseUrl)}/</id>
  <updated>${nowIso}</updated>
  <author>
    <name>${escapeXml(cfg.brand)} &amp; ${escapeXml(cfg.coDevName)}</name>
    <uri>${escapeXml(baseUrl)}</uri>
  </author>
${entries
  .map(
    (e) => `  <entry>
    <title>${escapeXml(e.title)}</title>
    <link href="${escapeXml(e.id)}" rel="alternate" type="text/html" />
    <id>${escapeXml(e.id)}</id>
    <updated>${e.updated}</updated>
    <summary>${escapeXml(e.summary)}</summary>
  </entry>`
  )
  .join('\n')}
</feed>`;

  return new NextResponse(atom, {
    status: 200,
    headers: {
      'Content-Type': 'application/atom+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
      'X-Robots-Tag': 'index, follow',
    },
  });
}
