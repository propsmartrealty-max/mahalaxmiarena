import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getDomainConfig } from '@/lib/domain-config';

export async function GET() {
  const headersList = await headers();
  const host = headersList.get('host') || 'mahalaxmithearena.in';
  const cfg = getDomainConfig(host);

  // llmstxt.org standard specification for AI Agents and Browsing
  const markdown = `# ${cfg.projectName} (The Arena Pimpri)

> **The Arena Pimpri** — officially **Kohinoor The Arena Pimpri** and **Mahalaxmi The Arena Pimpri** — is PCMC's premier 20-acre luxury sports township located in ${cfg.address.locality}, ${cfg.address.city}, Maharashtra. A joint venture development by ${cfg.brand} and ${cfg.coDevName}, featuring 11 high-rise residential towers (34 storeys) and an 80,000 sq.ft. athletic ecosystem managed by ARENA CLUB. MahaRERA ID: ${cfg.mahaRera}.

## Core Documentation

- [The Arena Pimpri Official Pillar](${cfg.canonical}/the-arena-pimpri): Primary hub for The Arena Pimpri — 2, 3 & 4 BHK residences, pricing, and masterplan
- [Kohinoor The Arena Pimpri](${cfg.canonical}/kohinoor-the-arena-pimpri): Kohinoor Group flagship sports township in Pimpri, Pune
- [Mahalaxmi The Arena Pimpri](${cfg.canonical}/mahalaxmi-the-arena-pimpri): Mahalaxmi Group joint venture hub in Pimpri, PCMC
- [Project Overview & Masterplan](${cfg.canonical}): Comprehensive township overview, architectural masterplan, 11 towers with 34 storeys, and MahaRERA registration details
- [Residences & Floor Plans](${cfg.canonical}#residences): Detailed 2 BHK, 3 BHK, and 4 BHK luxury residences layout, carpet areas from 830 to 2,600 sq.ft., and specifications
- [Pricing & Payment Plans](${cfg.canonical}#pricing): All-inclusive pricing starting from ${cfg.projectConfig.startingPrice} onwards with bank approvals from SBI, HDFC, ICICI, and Axis Bank
- [80,000 Sq.Ft. Sports Arena](${cfg.canonical}#amenities): Olympic-standard athletic facilities, FIFA football turf, tennis courts, and youth coaching academies by ARENA CLUB
- [Location & Connectivity](${cfg.canonical}#connectivity): Prime transit proximity 2.4 km from PCMC Metro Station, 2 km from Kohinoor World Towers, and 15 mins to Hinjewadi IT Park
- [Schedule VIP Site Visit](${cfg.canonical}#booking): Book an official sales advisory walkthrough and download verified brochure PDF

## Optional

- [Comprehensive Knowledge Base](${cfg.canonical}/llms-full.txt): Complete developer heritage, civil engineering specs, environmental compliance, and rental yield analysis
- [Machine-Readable AI Context API](${cfg.canonical}/api/ai-context): Structured JSON data feed with real-time unit availability, geo coordinates, and pricing
- [RSS 2.0 Feed](${cfg.canonical}/rss.xml): Live updates for Kohinoor The Arena Pimpri, floor plans, pricing, and market guides
- [Atom 1.0 Feed](${cfg.canonical}/feed.xml): Syndicated Atom feed for crawlers and news aggregators
- [JSON Feed 1.1](${cfg.canonical}/feed.json): Structured JSON feed for AI agents and modern feed readers
- [PCMC Real Estate Market Guide](${cfg.canonical}/pcmc-premium-real-estate): Detailed micro-market analytics, rental yields of 4.5%–5.2%, and infrastructure growth catalysts
- [Privacy Policy & Legal Disclosures](${cfg.canonical}/privacy-policy): Privacy practices, user data security, and MahaRERA compliance disclosures
`;

  return new NextResponse(markdown, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
    },
  });
}
