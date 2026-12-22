import { render, screen } from '@testing-library/react';
import { DachaCard } from '@/components/DachaCard';
import { FALLBACK_DACHAS } from '@/lib/fallback-data';
import {
  buildDachaJsonLd,
  buildWebsiteJsonLd,
  calculateStayEstimate,
} from '@/lib/seo';

describe('OnlaynDacha Frontend Logic & SEO', () => {
  it('calculates stay estimate with weekend surge properly', () => {
    // 2026-12-25 is Friday (weekend), 2026-12-26 is Saturday (weekend), 2026-12-27 is Sunday (weekday)
    const res = calculateStayEstimate(2000000, 3000000, '2026-12-25', '2026-12-28');
    expect(res.valid).toBe(true);
    expect(res.nights).toBe(3);
    // Fri (3M) + Sat (3M) + Sun (2M) = 8,000,000
    expect(res.totalPrice).toBe(8000000);
  });

  it('rejects checkout before or equal to checkin', () => {
    const res = calculateStayEstimate(2000000, 3000000, '2026-12-25', '2026-12-25');
    expect(res.valid).toBe(false);
    expect(res.error).toBeTruthy();
  });

  it('builds valid Schema.org JSON-LD for Google Search', () => {
    const siteSchema = buildWebsiteJsonLd();
    expect(siteSchema['@type']).toBe('WebSite');
    expect(siteSchema.potentialAction['@type']).toBe('SearchAction');

    const dachaSchema = buildDachaJsonLd(FALLBACK_DACHAS[0]);
    expect(dachaSchema['@type']).toBe('LodgingBusiness');
    expect(dachaSchema.address.addressCountry).toBe('UZ');
    expect(dachaSchema.aggregateRating.ratingValue).toBeGreaterThan(4);
  });

  it('renders DachaCard with title, district and capacity', () => {
    render(<DachaCard dacha={FALLBACK_DACHAS[0]} />);
    expect(
      screen.getByText('Chorvoq Panoramic Villa — Burchmulla'),
    ).toBeInTheDocument();
    expect(screen.getByText('14 kishigacha')).toBeInTheDocument();
  });
});
