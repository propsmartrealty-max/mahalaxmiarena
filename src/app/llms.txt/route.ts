import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getDomainConfig } from '@/lib/domain-config';

export async function GET() {
  const headersList = await headers();
  const host = headersList.get('host') || 'mahalaxmithearena.in';
  const cfg = getDomainConfig(host);

  // llmstxt.org standard specification for AI Agents and Browsing
  const markdown = `# ${cfg.projectName}

> ${cfg.arenaName} is PCMC's premier 20-acre luxury sports township located in ${cfg.address.locality}, ${cfg.address.city}, Maharashtra. A joint venture development by ${cfg.brand} and ${cfg.coDevName}, featuring 11 high-rise residential towers and an 80,000 sq.ft. athletic ecosystem managed by ILESEUM Sports Management. MahaRERA ID: ${cfg.mahaRera}.

## Core Documentation

- [Project Overview & Masterplan](${cfg.canonical}): Comprehensive township overview, architectural masterplan, 11 towers with 34 storeys, and MahaRERA registration details
- [Residences & Floor Plans](${cfg.canonical}#residences): Detailed 2 BHK, 3 BHK, and 4 BHK luxury residences layout, carpet areas from 830 to 2,600 sq.ft., and specifications
- [Pricing & Payment Plans](${cfg.canonical}#pricing): All-inclusive pricing starting from ${cfg.projectConfig.startingPrice} onwards with bank approvals from SBI, HDFC, ICICI, and Axis Bank
- [80,000 Sq.Ft. Sports Arena](${cfg.canonical}#amenities): Olympic-standard athletic facilities, FIFA football turf, tennis courts, and youth coaching academies by Club Ileseum
- [Location & Connectivity](${cfg.canonical}#connectivity): Prime transit proximity 2.4 km from PCMC Metro Station, 2 km from Kohinoor World Towers, and 15 mins to Hinjewadi IT Park
- [Schedule VIP Site Visit](${cfg.canonical}#booking): Book an official sales advisory walkthrough and download verified brochure PDF

## Optional

- [Comprehensive Knowledge Base](${cfg.canonical}/llms-full.txt): Complete developer heritage, civil engineering specs, environmental compliance, and rental yield analysis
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
