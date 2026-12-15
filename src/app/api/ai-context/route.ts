import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getDomainConfig } from '@/lib/domain-config';

/**
 * Machine-Readable WebMCP & Agent Context Endpoint
 * Provides autonomous AI agents (ChatGPT Search, Perplexity, Claude, Gemini, DeepSeek)
 * with real-time structured project intelligence and supported actions.
 */
export async function GET() {
  const headersList = await headers();
  const host = headersList.get('host') || 'kohinoorthearena.in';
  const cfg = getDomainConfig(host);

  const aiContext = {
    '@context': 'https://schema.org',
    schemaVersion: '1.0.0',
    protocol: 'WebMCP/1.0',
    canonical: cfg.canonical,
    timestamp: new Date().toISOString(),
    entity: {
      name: cfg.projectName,
      shortName: cfg.arenaName,
      alternateNames: [
        'Kohinoor The Arena Pimpri',
        'The Arena Pimpri',
        'Mahalaxmi The Arena Pimpri',
        'Kohinoor The Arena Pune',
      ],
      tagline: cfg.tagline,
      developers: {
        primary: cfg.brand,
        partner: cfg.coDevName,
        associate: 'Agarwal Sukhwani Associates',
      },
      mahaRera: {
        id: cfg.mahaRera,
        portal: 'https://maharera.mahaonline.gov.in',
        status: 'Registered & Approved',
      },
      status: 'Under Construction (New Launch)',
      possessionYear: cfg.projectConfig.possessionYear,
    },
    location: {
      address: cfg.address.street,
      locality: cfg.address.locality,
      city: cfg.address.city,
      state: cfg.address.region,
      postalCode: cfg.address.postalCode,
      country: cfg.address.country,
      geo: {
        latitude: 18.6278,
        longitude: 73.7997,
      },
      connectivity: {
        metro: '2.4 km from PCMC Metro Station (5 mins)',
        pimpriMetro: '2.4 km from Pimpri Metro Station',
        highway: 'Direct access to Old Mumbai-Pune Highway (NH 48)',
        commercial: '2.0 km from Kohinoor World Towers (KWT)',
        itHub: '9.9 km from Hinjewadi IT Park (15 mins)',
        railway: '2.8 km from Pimpri Railway Station',
      },
    },
    specifications: {
      landParcel: '20 Acres',
      totalTowers: cfg.projectConfig.towers,
      towerStoreys: cfg.projectConfig.floors,
      totalUnits: cfg.projectConfig.units,
      sportsEcosystemSqFt: cfg.projectConfig.sportsSqFt,
      sportsManager: cfg.projectConfig.managedBy,
    },
    inventory: [
      {
        type: '2 BHK Smart Residences',
        carpetAreaSqFt: '830 - 890',
        startingPrice: '₹1.20 Cr*',
        priceNumeric: 12000000,
        currency: 'INR',
        availability: 'Open for Booking (EOI Window)',
      },
      {
        type: '3 BHK Luxury Residences',
        carpetAreaSqFt: '1,150 - 1,420',
        startingPrice: '₹1.75 Cr*',
        priceNumeric: 17500000,
        currency: 'INR',
        availability: 'Open for Booking (EOI Window)',
      },
      {
        type: '4 BHK Grand Residences & Sky Penthouses',
        carpetAreaSqFt: '1,850 - 2,600',
        startingPrice: '₹2.95 Cr*',
        priceNumeric: 29500000,
        currency: 'INR',
        availability: 'Select Priority Units',
      },
    ],
    sportsAmenities: [
      'Full-size FIFA-standard football turf',
      'Professional cricket pitch & nets',
      'Tennis courts with floodlights',
      'Dedicated Padel tennis courts',
      'Pickleball and basketball courts',
      'Olympic-length infinity swimming pool',
      '1,787 sq.ft. cardio and strength gymnasium',
      'Indoor squash & badminton arenas',
      'Youth coaching academy managed by ARENA CLUB',
    ],
    agentActions: {
      scheduleSiteVisit: {
        method: 'POST',
        endpoint: `${cfg.canonical}/api/lead`,
        contentType: 'application/json',
        requiredFields: ['name', 'phone', 'email'],
        optionalFields: ['bhk', 'source', 'token'],
      },
      requestBrochure: {
        method: 'POST',
        endpoint: `${cfg.canonical}/api/lead`,
        contentType: 'application/json',
        requiredFields: ['name', 'phone'],
        optionalFields: ['email', 'source'],
      },
      officialAdvisoryPhone: cfg.contactPhone,
      whatsappInquiry: `https://wa.me/917744009295?text=Hello,%20I%20would%20like%20details%20for%20${encodeURIComponent(cfg.arenaName)}`,
    },
    documentation: {
      llmsTxt: `${cfg.canonical}/llms.txt`,
      llmsFullTxt: `${cfg.canonical}/llms-full.txt`,
      rssFeed: `${cfg.canonical}/rss.xml`,
      atomFeed: `${cfg.canonical}/feed.xml`,
      jsonFeed: `${cfg.canonical}/feed.json`,
      sitemap: `${cfg.canonical}/sitemap.xml`,
    },
  };

  return NextResponse.json(aiContext, {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
    },
  });
}
