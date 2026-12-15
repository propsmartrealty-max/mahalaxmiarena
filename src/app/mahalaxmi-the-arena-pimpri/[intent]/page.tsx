import MainLayout from "@/components/MainLayout";
import { Metadata } from 'next';
import { headers } from 'next/headers';
import { getDomainConfig } from '@/lib/domain-config';

type Props = { params: Promise<{ intent: string }> };

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await params;
  const intentStr = p.intent.replace(/-/g, ' ');
  let host = 'mahalaxmithearena.in';
  try {
    const headersList = await headers();
    host = headersList.get('host') || 'mahalaxmithearena.in';
  } catch {}
  const cfg = getDomainConfig(host);
  const ogTitle = encodeURIComponent(`Mahalaxmi The Arena Pimpri — ${intentStr}`);
  const ogSub   = encodeURIComponent('Luxury 2, 3 & 4 BHK | Pimpri, Pune');
  const ogUrl   = `${cfg.canonical}/api/og?title=${ogTitle}&sub=${ogSub}&brand=${encodeURIComponent(cfg.brand)}`;
  const intentTitle = intentStr.replace(/\b\w/g, (c) => c.toUpperCase());
  const title = `Mahalaxmi The Arena Pimpri ${intentTitle} | The Arena PCMC`;
  const description = `Mahalaxmi The Arena Pimpri ${intentStr} — Luxury 2, 3 & 4 BHK flats starting ₹1.20 Cr with 80,000 sq.ft. ARENA CLUB sports arena near PCMC Metro. MahaRERA ${cfg.mahaRera}.`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `${cfg.canonical}/mahalaxmi-the-arena-pimpri/${p.intent}` },
    openGraph: {
      title,
      description,
      images: [{ url: ogUrl, width: 1200, height: 630, alt: `Mahalaxmi The Arena Pimpri ${intentTitle}` }],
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
  const intentStr = p.intent.replace(/-/g, ' ');
  let host = 'mahalaxmithearena.in';
  try {
    const headersList = await headers();
    host = headersList.get('host') || 'mahalaxmithearena.in';
  } catch {}
  const cfg = getDomainConfig(host);
  const pageUrl = `${cfg.canonical}/mahalaxmi-the-arena-pimpri/${p.intent}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": cfg.canonical },
      { "@type": "ListItem", "position": 2, "name": cfg.brand, "item": `${cfg.canonical}/mahalaxmi-the-arena-pimpri` },
      { "@type": "ListItem", "position": 3, "name": intentStr.replace(/\b\w/g, c => c.toUpperCase()), "item": pageUrl }
    ]
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <MainLayout h1={`Mahalaxmi The Arena Pimpri ${intentStr}`} keyword={`mahalaxmi the arena pimpri ${intentStr}`} />
    </>
  );
}
