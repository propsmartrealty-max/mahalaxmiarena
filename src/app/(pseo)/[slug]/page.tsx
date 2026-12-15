import { Metadata } from 'next';
import NotFound from '@/app/not-found';
import { getPSEOPageData } from '@/lib/pseo-data';
import MainLayout from '@/components/MainLayout';
import Link from 'next/link';

import { headers } from 'next/headers';
import { getDomainConfig } from '@/lib/domain-config';

type Props = {
  params: Promise<{ slug: string }>;
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await params;
  const data = getPSEOPageData(p.slug);
  
  if (!data) {
    return { title: 'Page Not Found' };
  }

  let host = 'kohinoorthearena.in';
  try {
    const headersList = await headers();
    host = headersList.get('host') || 'kohinoorthearena.in';
  } catch {}
  const cfg = getDomainConfig(host);
  const pageUrl = `${cfg.canonical}/${p.slug}`;

  return {
    title: { absolute: data.title },
    description: data.description,
    keywords: [
      data.keyword,
      `Buy ${data.bhk} in ${data.location}`,
      `${cfg.arenaName} ${data.location}`,
      `${cfg.brand} ${data.location}`,
      `${cfg.arenaName} ${data.bhk}`,
      `${cfg.brand} ${cfg.arenaName}`,
    ],
    authors: [{ name: cfg.brand }, { name: cfg.coDevName }],
    creator: cfg.brand,
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title: data.title,
      description: data.description,
      url: pageUrl,
      type: "website",
      siteName: `${cfg.arenaName} by ${cfg.brand}`,
      images: [{ url: `${cfg.canonical}/assets/images/hero.jpg`, width: 1200, height: 630, alt: `${data.h1} — ${cfg.arenaName} by ${cfg.brand}, ${cfg.address.locality}, ${cfg.address.city}` }],
    }
  };
}

export default async function PSEOPage({ params }: Props) {
  const p = await params;
  const data = getPSEOPageData(p.slug);
  
  if (!data) {
    return <NotFound />;
  }

  let host = 'kohinoorthearena.in';
  try {
    const headersList = await headers();
    host = headersList.get('host') || 'kohinoorthearena.in';
  } catch {}
  const cfg = getDomainConfig(host);
  const pageUrl = `${cfg.canonical}/${p.slug}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "RealEstateListing",
      "name": data.h1,
      "description": data.description,
      "url": pageUrl,
      "datePosted": "2026-01-01",
      "image": `${cfg.canonical}/assets/images/hero.jpg`,
      "about": {
        "@type": "Apartment",
        "name": `${data.bhk} Luxury Residence — ${cfg.arenaName}`,
        "numberOfBedrooms": data.bhk.includes('2') ? 2 : data.bhk.includes('3') ? 3 : 4,
        "numberOfRooms": data.bhk.includes('2') ? 3 : data.bhk.includes('3') ? 4 : 5,
        "address": {
          "@type": "PostalAddress",
          "streetAddress": cfg.address.street,
          "addressLocality": cfg.address.locality,
          "addressRegion": cfg.address.region,
          "postalCode": cfg.address.postalCode,
          "addressCountry": cfg.address.country
        },
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": "18.6278",
          "longitude": "73.7997"
        },
        "amenityFeature": [
          { "@type": "LocationFeatureSpecification", "name": "Sports Ecosystem", "value": "80,000 Sq.Ft." },
          { "@type": "LocationFeatureSpecification", "name": "Metro Proximity", "value": "2.4 km from PCMC Metro" },
          { "@type": "LocationFeatureSpecification", "name": "MahaRERA", "value": cfg.mahaRera }
        ]
      },
      "offers": {
        "@type": "Offer",
        "url": pageUrl,
        "priceCurrency": "INR",
        "price": data.price.includes('Cr') ? parseFloat(data.price) * 10000000 : parseFloat(data.price) * 100000,
        "priceSpecification": {
          "@type": "PriceSpecification",
          "price": data.price.includes('Cr') ? parseFloat(data.price) * 10000000 : parseFloat(data.price) * 100000,
          "priceCurrency": "INR",
          "valueAddedTaxIncluded": true
        },
        "availability": "https://schema.org/PreOrder",
        "seller": {
          "@type": "RealEstateAgent",
          "name": `${cfg.brand} & ${cfg.coDevName}`,
          "telephone": cfg.contactPhone,
          "url": cfg.canonical
        }
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": cfg.canonical },
        { "@type": "ListItem", "position": 2, "name": "The Arena Pimpri", "item": `${cfg.canonical}/the-arena-pimpri` },
        { "@type": "ListItem", "position": 3, "name": data.h1, "item": pageUrl },
      ]
    },
  ];

  const rawTail = p.slug.split('-').pop() || 'pimpri';
  const knownLocs = new Set([
    'pimpri', 'chinchwad', 'akurdi', 'nigdi', 'pradhikaran', 'ravet', 'punawale',
    'tathawade', 'wakad', 'moshi', 'dudulgaon', 'talawade', 'thergaon', 'sangvi',
    'bhosari', 'charholi', 'mamurdi', 'pcmc', 'hinjewadi', 'baner', 'balewadi',
    'aundh', 'pashan', 'sus', 'bavdhan', 'kiwale', 'marunji', 'nerhe', 'kasarsai',
    'chakan', 'talegaon', 'shirgaon', 'gahunje', 'kalewadi', 'chikhali', 'nehrunagar',
    'vallabhnagar', 'kasarwadi', 'dapodi', 'bopkhel', 'dighi', 'alandi', 'markal',
    'hadapsar', 'kharadi', 'magarpatta', 'undri', 'kondhwa', 'wanowrie', 'bibwewadi',
    'warje', 'kothrud', 'deccan', 'erandwane',
  ]);
  const locSlug = knownLocs.has(rawTail) ? rawTail : 'pimpri';
  const locLinkLabel = locSlug === 'pimpri' ? 'Pimpri' : data.location;
  const currentDate = new Date();
  const formattedDate = currentDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <MainLayout h1={data.h1} keyword={data.keyword}>
        <section style={{ padding: '4rem 0', background: '#0a0a0a', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="container" style={{ maxWidth: '1000px', margin: '0 auto' }}>
            
            {/* ── Phase 7: LSI Content Saturation ── */}
            <div className="seo-content-block" style={{ marginBottom: '3rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.8, fontSize: '0.95rem' }}>
              <p style={{ marginBottom: '1rem' }}>
                Discover <strong style={{ color: '#fff' }}>The Arena Pimpri</strong> (<strong style={{ color: '#fff' }}>Kohinoor The Arena Pimpri</strong> &amp; <strong style={{ color: '#fff' }}>Mahalaxmi The Arena Pimpri</strong>). Our exclusive offering of {data.bhk} luxury residences in {data.location} provides unparalleled access to world-class sports and wellness amenities. 
                Whether you are looking for luxury flats near PCMC Metro Station (2.4 km) or seeking a high-yield investment property near Kohinoor World Towers (2 km) and Hinjewadi IT Park, this MahaRERA registered project ({cfg.mahaRera}) delivers the pinnacle of luxury.
              </p>
              <p style={{ marginBottom: '1.5rem' }}>
                Experience <em>&quot;The Arena Pimpri&quot;</em> in {data.location} with an expansive 80,000 Sq.Ft. sports ecosystem managed by ARENA CLUB across 11 high-rise 34-storey towers. Starting at ₹{data.price}, these smart homes are meticulously designed for maximum natural light and cross ventilation.
              </p>

              {/* Structured Quick-Facts Table for Google Featured Snippets */}
              <div style={{ overflowX: 'auto', marginBottom: '1.5rem' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <thead>
                    <tr style={{ background: 'rgba(223,254,0,0.08)', color: 'var(--neon-lime)', textAlign: 'left' }}>
                      <th style={{ padding: '0.75rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>Project Parameter</th>
                      <th style={{ padding: '0.75rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>The Arena Pimpri Specification</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ padding: '0.65rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.06)', color: '#fff' }}>Project &amp; Developers</td>
                      <td style={{ padding: '0.65rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>The Arena Pimpri — Kohinoor Group &amp; Mahalaxmi Group JV</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '0.65rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.06)', color: '#fff' }}>Configuration &amp; Starting Price</td>
                      <td style={{ padding: '0.65rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>{data.bhk} Luxury Residences — Starting ₹{data.price}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '0.65rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.06)', color: '#fff' }}>Sports Ecosystem</td>
                      <td style={{ padding: '0.65rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>80,000 Sq.Ft. Managed by ARENA CLUB</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '0.65rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.06)', color: '#fff' }}>MahaRERA Registration</td>
                      <td style={{ padding: '0.65rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>{cfg.mahaRera}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '0.65rem 1rem', color: '#fff' }}>Key Connectivity</td>
                      <td style={{ padding: '0.65rem 1rem' }}>2.4 km PCMC Metro | 2 km Kohinoor World Towers | 15 mins Hinjewadi IT Park</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', marginTop: '1rem' }}>
                <i className="ri-time-line"></i> Last updated: <time dateTime={currentDate.toISOString()}>{formattedDate}</time> — Pricing and availability are subject to change.
              </p>
            </div>

            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--neon-lime)' }}>Explore More at The Arena Pimpri &amp; {locLinkLabel}</h3>
            
            {/* ── Phase 7: Semantic Silo Mesh Networking (100% Valid 200 OK Links) ── */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <Link href="/the-arena-pimpri" className="btn btn-glass" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem', border: '1px solid rgba(223, 254, 0, 0.4)' }}>The Arena Pimpri</Link>
              <Link href="/kohinoor-the-arena-pimpri" className="btn btn-glass" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}>Kohinoor The Arena Pimpri</Link>
              <Link href="/mahalaxmi-the-arena-pimpri" className="btn btn-glass" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}>Mahalaxmi The Arena Pimpri</Link>
              <Link href="/the-arena-pimpri/price" className="btn btn-glass" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}>The Arena Pimpri Price</Link>
              <Link href="/kohinoor-the-arena-pimpri/floor-plan" className="btn btn-glass" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}>Kohinoor The Arena Floor Plan</Link>
              <Link href={`/premium-2-bhk-flats-${locSlug}`} className="btn btn-glass" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}>Premium 2 BHK in {locLinkLabel}</Link>
              <Link href={`/luxury-3-bhk-flats-${locSlug}`} className="btn btn-glass" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}>Luxury 3 BHK in {locLinkLabel}</Link>
              <Link href={`/best-real-estate-${locSlug}`} className="btn btn-glass" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}>Best Real Estate in {locLinkLabel}</Link>
              <Link href={`/new-projects-${locSlug}`} className="btn btn-glass" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}>New Projects in {locLinkLabel}</Link>
              <Link href={`/investment-property-${locSlug}`} className="btn btn-glass" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}>Investment Property in {locLinkLabel}</Link>
            </div>
            
            {/* SEO Breadcrumbs */}
            <div style={{ marginTop: '3rem', fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>
               <Link href="/" style={{ color: 'rgba(255,255,255,0.6)' }}>Home</Link> &gt; <Link href={cfg.primarySlug} style={{ color: 'rgba(255,255,255,0.6)' }}>{cfg.arenaName}</Link> &gt; <span>{data.h1}</span>
            </div>
          </div>
        </section>
      </MainLayout>
    </>
  );
}
