import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getDomainConfig } from '@/lib/domain-config';
import { getBlogPosts } from '@/lib/blog';

export const dynamic = 'force-dynamic';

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

  const items = [
    {
      id: `${baseUrl}/kohinoor-the-arena-pimpri`,
      url: `${baseUrl}/kohinoor-the-arena-pimpri`,
      title: `Kohinoor The Arena Pimpri — Luxury 2, 3 & 4 BHK Sports Township`,
      summary: `Official Kohinoor The Arena Pimpri hub: 11 high-rise towers, 80,000 sq.ft. ARENA CLUB sports ecosystem, starting ₹1.20 Cr. MahaRERA ${cfg.mahaRera}.`,
      image: cfg.ogImage,
      date_published: '2026-01-01T00:00:00.000Z',
      date_modified: nowIso,
      tags: ['Kohinoor The Arena Pimpri', 'The Arena Pimpri', 'PCMC Sports Township', 'MahaRERA PR1261012602774'],
    },
    {
      id: `${baseUrl}/the-arena-pimpri`,
      url: `${baseUrl}/the-arena-pimpri`,
      title: `The Arena Pimpri — Masterplan, Floor Plans & Pricing`,
      summary: `The Arena Pimpri by Kohinoor Group & Mahalaxmi Group — 2, 3 & 4 BHK luxury homes 2.4 km from PCMC Metro Station and 2 km from Kohinoor World Towers.`,
      image: cfg.ogImage,
      date_published: '2026-01-01T00:00:00.000Z',
      date_modified: nowIso,
      tags: ['The Arena Pimpri', '2 BHK Pimpri', '3 BHK Pimpri', '4 BHK Pimpri'],
    },
    {
      id: `${baseUrl}/kohinoor-the-arena-pimpri/price`,
      url: `${baseUrl}/kohinoor-the-arena-pimpri/price`,
      title: `Kohinoor The Arena Pimpri Price List & Payment Plans`,
      summary: `All-inclusive pricing starting ₹1.20 Cr (2 BHK), ₹1.75 Cr (3 BHK), and ₹2.95 Cr (4 BHK Sky Penthouses) at Kohinoor The Arena Pimpri.`,
      image: cfg.ogImage,
      date_published: '2026-01-01T00:00:00.000Z',
      date_modified: nowIso,
      tags: ['Kohinoor The Arena Pimpri Price', 'The Arena Pimpri Cost Sheet'],
    },
    {
      id: `${baseUrl}/mahalaxmi-the-arena-pimpri`,
      url: `${baseUrl}/mahalaxmi-the-arena-pimpri`,
      title: `Mahalaxmi The Arena Pimpri — Joint Venture Residences`,
      summary: `Mahalaxmi The Arena Pimpri: 20-acre luxury sports township in Pimpri Chinchwad with ARENA CLUB sports management.`,
      image: cfg.ogImage,
      date_published: '2026-01-01T00:00:00.000Z',
      date_modified: nowIso,
      tags: ['Mahalaxmi The Arena Pimpri', 'Pimpri Real Estate'],
    },
    ...posts.map((post) => ({
      id: `${baseUrl}/blog/${post.slug}`,
      url: `${baseUrl}/blog/${post.slug}`,
      title: post.title,
      summary: post.description,
      image: cfg.ogImage,
      date_published: post.date ? new Date(post.date).toISOString() : nowIso,
      date_modified: nowIso,
      tags: ['Pune Real Estate', 'Kohinoor The Arena Pimpri'],
    })),
  ];

  const feed = {
    version: 'https://jsonfeed.org/version/1.1',
    title: cfg.title,
    home_page_url: baseUrl,
    feed_url: `${baseUrl}/feed.json`,
    description: cfg.description,
    icon: `${baseUrl}/icon-192.png`,
    favicon: `${baseUrl}/favicon.ico`,
    language: 'en-IN',
    authors: [
      {
        name: `${cfg.brand} & ${cfg.coDevName}`,
        url: baseUrl,
      },
    ],
    items,
  };

  return NextResponse.json(feed, {
    status: 200,
    headers: {
      'Content-Type': 'application/feed+json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
      'X-Robots-Tag': 'index, follow',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
