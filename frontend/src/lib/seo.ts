import { DachaDetail, DachaSummary } from './types';

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://onlayndacha.uz';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export function formatUzs(amount: number): string {
  return `${new Intl.NumberFormat('uz-UZ').format(amount)} soʻm`;
}

export function calculateStayEstimate(
  pricePerNight: number,
  weekendPricePerNight: number,
  checkIn: string,
  checkOut: string,
): { nights: number; totalPrice: number; valid: boolean; error?: string } {
  if (!checkIn || !checkOut) {
    return { nights: 0, totalPrice: 0, valid: false };
  }

  const start = new Date(`${checkIn}T00:00:00Z`);
  const end = new Date(`${checkOut}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return { nights: 0, totalPrice: 0, valid: false, error: 'Sana notoʻgʻri' };
  }

  const diffDays = Math.round(
    (end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000),
  );
  if (diffDays <= 0) {
    return {
      nights: 0,
      totalPrice: 0,
      valid: false,
      error: 'Chiqish sanasi kirish sanasidan keyin boʻlishi kerak',
    };
  }

  let totalPrice = 0;
  for (let i = 0; i < diffDays; i += 1) {
    const day = new Date(start.getTime() + i * 24 * 60 * 60 * 1000);
    const dow = day.getUTCDay();
    const isWeekend = dow === 5 || dow === 6;
    totalPrice += isWeekend ? weekendPricePerNight : pricePerNight;
  }

  return { nights: diffDays, totalPrice, valid: true };
}

export function buildWebsiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'OnlaynDacha',
    url: SITE_URL,
    description:
      'Oʻzbekistonda (Chorvoq, Chimyon, Amirsoy, Zomin) dacha va kottejlarni onlayn qidirish va bron qilish platformasi.',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/dachalar?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'OnlaynDacha',
    url: SITE_URL,
    logo: `${SITE_URL}/icon.svg`,
    areaServed: 'UZ',
    sameAs: ['https://t.me/onlayndacha', 'https://instagram.com/onlayndacha'],
  };
}

export function buildDachaJsonLd(dacha: DachaSummary | DachaDetail) {
  return {
    '@context': 'https://schema.org',
    '@type': 'LodgingBusiness',
    name: dacha.title,
    description: dacha.description,
    url: `${SITE_URL}/dachalar/${dacha.slug}`,
    image: dacha.images,
    address: {
      '@type': 'PostalAddress',
      streetAddress: dacha.address,
      addressLocality: dacha.district,
      addressRegion: dacha.region,
      addressCountry: 'UZ',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: dacha.latitude,
      longitude: dacha.longitude,
    },
    priceRange: `${formatUzs(dacha.pricePerNight)} / tun`,
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: dacha.rating,
      reviewCount: Math.max(1, dacha.reviewsCount),
    },
    amenityFeature: dacha.amenities.map((name) => ({
      '@type': 'LocationFeatureSpecification',
      name,
      value: true,
    })),
  };
}
