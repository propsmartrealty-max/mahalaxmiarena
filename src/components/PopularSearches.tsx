import React from 'react';
import Link from 'next/link';
import { getMasterHubPages } from '@/lib/pseo-data';

export default function PopularSearches() {
  // Lightweight Master Hub list (avoids building 31k+ pSEO objects during SSR)
  const topHubs = getMasterHubPages().slice(0, 50);

  return (
    <section style={{ padding: '4rem 0', background: '#090514', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
      <div className="container">
        <h3 style={{ color: 'var(--neon-lime)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '1.5rem' }}>
          Trending Searches • Mahalaxmi Kohinoor PCMC Real Estate
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem 1.5rem' }}>
          {topHubs.map((page, i) => (
            <Link 
              key={i} 
              href={`/${page.slug}`} 
              className="popular-search-link"
              style={{ fontSize: '0.8rem', color: '#a0a0a0', textDecoration: 'none', transition: 'color 0.2s' }}
            >
              {page.h1}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
