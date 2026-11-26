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
  return {
    title: `Kohinoor The Arena Pimpri | Luxury 2, 3 & 4 BHK Flats PCMC`,
    description: `Kohinoor The Arena Pimpri: Luxury 2, 3 & 4 BHK homes with 80,000 sq ft sports arena by ILESEUM. Near PCMC Metro & KWT. MahaRERA approved. Enquire today!`,
    alternates: { canonical: `${cfg.canonical}/kohinoor-the-arena-pimpri` },
  };
}

export default function Page() {
  return <MainLayout h1="Kohinoor The Arena Pimpri" keyword="kohinoor the arena pimpri" />;
}
