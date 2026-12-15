import MainLayout from "@/components/MainLayout";
import { Metadata } from 'next';
import { headers } from 'next/headers';
import { getDomainConfig } from '@/lib/domain-config';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  let host = 'mahalaxmithearena.in';
  let pathname = '/mahalaxmi-the-arena-pimpri';
  try {
    const headersList = await headers();
    host = headersList.get('host') || 'mahalaxmithearena.in';
    pathname = headersList.get('x-arena-pathname') || '/mahalaxmi-the-arena-pimpri';
  } catch {}
  const cfg = getDomainConfig(host);
  const canonicalUrl = pathname === '/' ? cfg.canonical : `${cfg.canonical}/mahalaxmi-the-arena-pimpri`;
  const title = pathname === '/'
    ? cfg.title
    : `Mahalaxmi The Arena Pimpri | 2, 3 & 4 BHK Flats & Price`;
  return {
    title: { absolute: title },
    description: pathname === '/' ? cfg.description : `Mahalaxmi The Arena Pimpri (The Arena Pimpri): Luxury 2, 3 & 4 BHK homes with 80,000 sq ft sports arena by ARENA CLUB. Near PCMC Metro & KWT. MahaRERA ${cfg.mahaRera}.`,
    alternates: { canonical: canonicalUrl },
    openGraph: { url: canonicalUrl, title },
  };
}

export default function Page() {
  return <MainLayout h1="Mahalaxmi The Arena Pimpri" keyword="mahalaxmi the arena pimpri" />;
}
