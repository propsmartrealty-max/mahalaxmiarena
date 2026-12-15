import MainLayout from "@/components/MainLayout";
import { Metadata } from 'next';
import { headers } from 'next/headers';
import { getDomainConfig } from '@/lib/domain-config';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  let host = 'kohinoorthearena.in';
  try {
    const headersList = await headers();
    host = headersList.get('host') || 'kohinoorthearena.in';
  } catch {}
  const cfg = getDomainConfig(host);
  const canonicalUrl = `${cfg.canonical}/the-arena-pimpri`;
  const title = `The Arena Pimpri | Kohinoor & Mahalaxmi 2, 3 & 4 BHK Sports Township`;
  const description = `The Arena Pimpri (Kohinoor The Arena & Mahalaxmi The Arena): 20-acre luxury sports township in Pimpri, Pune. 11 towers, 80,000 sq.ft. ARENA CLUB sports arena, 2, 3 & 4 BHK from ₹1.20 Cr. MahaRERA ${cfg.mahaRera}.`;

  return {
    title: { absolute: title },
    description,
    keywords: [
      'The Arena Pimpri',
      'The Arena Pimpri Pune',
      'The Arena Pimpri Chinchwad',
      'The Arena PCMC',
      'Kohinoor The Arena Pimpri',
      'Mahalaxmi The Arena Pimpri',
      'The Arena Pimpri price',
      'The Arena Pimpri floor plan',
      'The Arena Pimpri brochure',
      'The Arena Pimpri MahaRERA',
    ],
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: `${cfg.arenaName} by ${cfg.brand}`,
      images: [{ url: cfg.ogImage, width: 1200, height: 630, alt: 'The Arena Pimpri — Luxury Sports Township Residences' }],
      type: 'website',
      locale: 'en_IN',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [cfg.ogImage],
    },
  };
}

export default async function Page() {
  let host = 'kohinoorthearena.in';
  try {
    const headersList = await headers();
    host = headersList.get('host') || 'kohinoorthearena.in';
  } catch {}
  const cfg = getDomainConfig(host);
  const pageUrl = `${cfg.canonical}/the-arena-pimpri`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": cfg.canonical },
      { "@type": "ListItem", "position": 2, "name": "The Arena Pimpri", "item": pageUrl }
    ]
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <MainLayout h1="The Arena Pimpri — Luxury 2, 3 & 4 BHK Sports Township" keyword="the arena pimpri • kohinoor & mahalaxmi" />
    </>
  );
}
