import MainLayout from "@/components/MainLayout";
import { Metadata } from 'next';
import { headers } from 'next/headers';
import { getDomainConfig } from '@/lib/domain-config';

type Props = { params: Promise<{ intent: string }> };

export const dynamic = 'force-dynamic';

function formatIntent(slug: string): string {
  return slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await params;
  const intentTitle = formatIntent(p.intent);
  let host = 'kohinoorthearena.in';
  try {
    const headersList = await headers();
    host = headersList.get('host') || 'kohinoorthearena.in';
  } catch {}
  const cfg = getDomainConfig(host);
  const pageUrl = `${cfg.canonical}/the-arena-pimpri/${p.intent}`;
  const ogTitle = encodeURIComponent(`The Arena Pimpri — ${intentTitle}`);
  const ogSub = encodeURIComponent(`Kohinoor & Mahalaxmi | 2, 3 & 4 BHK Sports Township`);
  const ogUrl = `${cfg.canonical}/api/og?title=${ogTitle}&sub=${ogSub}&brand=${encodeURIComponent(cfg.brand)}`;
  const title = `The Arena Pimpri ${intentTitle} | Kohinoor & Mahalaxmi PCMC`;
  const description = `Explore The Arena Pimpri ${intentTitle.toLowerCase()} details. Luxury 2, 3 & 4 BHK flats starting ₹1.20 Cr with 80,000 sq.ft. ARENA CLUB sports arena near PCMC Metro. MahaRERA ${cfg.mahaRera}.`;

  return {
    title: { absolute: title },
    description,
    keywords: [
      `The Arena Pimpri ${intentTitle}`,
      `Kohinoor The Arena Pimpri ${intentTitle}`,
      `Mahalaxmi The Arena Pimpri ${intentTitle}`,
      'The Arena Pimpri',
      'Kohinoor The Arena Pimpri',
    ],
    alternates: { canonical: pageUrl },
    openGraph: {
      title,
      description,
      url: pageUrl,
      images: [{ url: ogUrl, width: 1200, height: 630, alt: `The Arena Pimpri ${intentTitle}` }],
      type: 'website',
      locale: 'en_IN',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogUrl],
    },
  };
}

export default async function Page({ params }: Props) {
  const p = await params;
  const intentTitle = formatIntent(p.intent);
  let host = 'kohinoorthearena.in';
  try {
    const headersList = await headers();
    host = headersList.get('host') || 'kohinoorthearena.in';
  } catch {}
  const cfg = getDomainConfig(host);
  const pageUrl = `${cfg.canonical}/the-arena-pimpri/${p.intent}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": cfg.canonical },
      { "@type": "ListItem", "position": 2, "name": "The Arena Pimpri", "item": `${cfg.canonical}/the-arena-pimpri` },
      { "@type": "ListItem", "position": 3, "name": intentTitle, "item": pageUrl }
    ]
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <MainLayout h1={`The Arena Pimpri ${intentTitle}`} keyword={`the arena pimpri ${intentTitle.toLowerCase()}`} />
    </>
  );
}
