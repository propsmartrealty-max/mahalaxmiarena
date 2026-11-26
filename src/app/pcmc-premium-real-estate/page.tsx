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
    title: `PCMC Premium Real Estate | Luxury Flats in Pimpri Pune`,
    description: `PCMC Premium Real Estate: Luxury 2, 3 & 4 BHK flats in Pimpri, Pune at The Arena by Kohinoor & Mahalaxmi Group. MahaRERA approved. Schedule your VIP visit!`,
    alternates: { canonical: `${cfg.canonical}/pcmc-premium-real-estate` },
  };
}

export default function Page() {
  return <MainLayout h1="PCMC Premium Real Estate" keyword="premium real estate pcmc pimpri chinchwad" />;
}
