'use client';
// components/communities/CoverageStrip.tsx — "where we are", at a glance.
// The hero only ever shows one city, so a visitor could not tell we cover
// anywhere else, let alone outside India. This strip sits under the hero
// tools: one line per region with its city count. Tapping a region opens the
// city palette already on that region; "all cities" goes to the full map.
import Link from 'next/link';
import { useMemo } from 'react';
import { ArrowRight, Globe2 } from 'lucide-react';
import { CITY_COUNTRY, WORLD_REGIONS } from '@/lib/communities';

/** Regions in the order we show them: home first, then by distance of interest. */
const ORDER = ['India', 'Asia-Pacific', 'Middle East', 'Europe', 'North America', 'Latin America', 'Africa'];

export function regionOfCity(city: string): string {
  for (const [region, cities] of Object.entries(WORLD_REGIONS)) {
    if (cities.includes(city)) return region;
  }
  return 'India';
}

export function CoverageStrip({
  counts, current, onPickRegion,
}: {
  counts: Map<string, number>;
  current: string;
  onPickRegion: (region: string) => void;
}) {
  const { regions, cities, countries } = useMemo(() => {
    const byRegion = new Map<string, number>();
    const seenCountries = new Set<string>();
    let cityTotal = 0;
    for (const [city, n] of counts) {
      if (!n || city === 'Online') continue;
      cityTotal++;
      const r = regionOfCity(city);
      byRegion.set(r, (byRegion.get(r) ?? 0) + 1);
      seenCountries.add(CITY_COUNTRY[city] ?? 'India');
    }
    return {
      regions: ORDER.filter((r) => byRegion.has(r)).map((r) => ({ name: r, n: byRegion.get(r)! })),
      cities: cityTotal,
      countries: seenCountries.size,
    };
  }, [counts]);

  if (regions.length < 2) return null;
  const here = regionOfCity(current);

  return (
    <div className="cop-cover" aria-label="Cities we cover">
      <span className="cop-cover-lead">
        <Globe2 size={14} aria-hidden="true" />
        {cities} cities · {countries} countries
      </span>
      <div className="cop-cover-rows">
        {regions.map((r) => (
          <button
            key={r.name}
            type="button"
            className={`cop-cover-pill${r.name === here ? ' on' : ''}`}
            onClick={() => onPickRegion(r.name)}
            aria-label={`${r.name}: ${r.n} cities. Browse`}
          >
            {r.name} <span className="n">{r.n}</span>
          </button>
        ))}
        <Link href="/cities" className="cop-cover-all">
          All cities <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
