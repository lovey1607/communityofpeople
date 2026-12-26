// lib/communities/stats.ts — one place for the headline numbers, so no page
// can quote a count that the data does not support. The site previously said
// "98 cities" in three places while the data held 95.
import { COMMUNITIES } from '@/lib/communities/data';
import { CITY_COUNTRY, countByCity } from '@/lib/communities';

/** A city counts as covered only once it is a real browsable destination. */
function destinations(): Map<string, number> {
  const out = new Map<string, number>();
  for (const [city, n] of Object.entries(countByCity(COMMUNITIES.filter((c) => c.status === 'approved')))) {
    if (n > 0 && city !== 'Online') out.set(city, n);
  }
  return out;
}

export type CoverageStats = {
  listings: number;
  cities: number;
  countries: number;
  /** Cities solid enough to put in navigation — the brief's 10-listing floor. */
  navCities: string[];
};

export function coverage(minForNav = 10): CoverageStats {
  const d = destinations();
  return {
    listings: COMMUNITIES.filter((c) => c.status === 'approved').length,
    cities: d.size,
    countries: new Set([...d.keys()].map((c) => CITY_COUNTRY[c] ?? 'India')).size,
    navCities: [...d.entries()]
      .filter(([, n]) => n >= minForNav)
      .sort((a, b) => b[1] - a[1])
      .map(([c]) => c),
  };
}
