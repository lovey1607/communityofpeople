// app/cities/page.tsx — every city we cover, grouped by region and country.
// The marketplace only ever shows one city at a time, so this is the page that
// answers "do you cover where I am?" without typing anything.
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { COMMUNITIES } from '@/lib/communities/data';
import { CITY_COUNTRY, WORLD_REGIONS, countByCity, slugForCity } from '@/lib/communities';
import './cities.css';

const ORDER = ['India', 'Asia-Pacific', 'Middle East', 'Europe', 'North America', 'Latin America', 'Africa'];
const regionOf = (city: string) =>
  Object.entries(WORLD_REGIONS).find(([, cs]) => cs.includes(city))?.[0] ?? 'India';

export const metadata: Metadata = {
  title: 'Every city we cover — Community of People',
  description:
    'Run clubs, sports groups, book clubs, founder circles and more — the full list of cities and countries covered by Community of People, in India and worldwide.',
};

type City = { name: string; n: number; slug: string };

export default function CitiesPage() {
  // Same source the city picker uses, so the numbers here match the rest of the
  // site. It counts by destination, not by raw city name: Noida, Faridabad,
  // Thane and the like roll into their metro, which is how the site browses.
  const counts = new Map<string, number>();
  for (const [city, n] of Object.entries(countByCity(COMMUNITIES.filter((c) => c.status === 'approved')))) {
    if (n > 0 && city !== 'Online') counts.set(city, n);
  }

  // region → country → cities, each sorted by how much we have there
  const regions = new Map<string, Map<string, City[]>>();
  for (const [name, n] of counts) {
    const region = regionOf(name);
    const country = CITY_COUNTRY[name] ?? 'India';
    if (!regions.has(region)) regions.set(region, new Map());
    const byCountry = regions.get(region)!;
    if (!byCountry.has(country)) byCountry.set(country, []);
    byCountry.get(country)!.push({ name, n, slug: slugForCity(name) });
  }
  for (const byCountry of regions.values()) {
    for (const list of byCountry.values()) list.sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
  }

  const ordered = ORDER.filter((r) => regions.has(r));
  const totalCities = counts.size;
  const totalCountries = new Set([...counts.keys()].map((c) => CITY_COUNTRY[c] ?? 'India')).size;

  return (
    <main className="cities">
      <header className="cities-head">
        <div className="wrap">
          <p className="cities-kicker">Where we are</p>
          <h1>{totalCities} cities, {totalCountries} countries.</h1>
          <p className="cities-lead">
            Every city with at least one community on Community of People. Tap one to see what is
            running there. The number is what you will see when you pick that city — neighbouring
            metro cities share a pool, so Delhi, Gurgaon and Noida show the same count.
          </p>
          <nav className="cities-jump" aria-label="Jump to a region">
            {ordered.map((r) => (
              <a key={r} href={`#${r.toLowerCase().replace(/[^a-z]+/g, '-')}`}>
                {r} <span className="n">{[...regions.get(r)!.values()].flat().length}</span>
              </a>
            ))}
          </nav>
        </div>
      </header>

      <div className="wrap cities-body">
        {ordered.map((region) => {
          const byCountry = regions.get(region)!;
          const countries = [...byCountry.entries()].sort(
            (a, b) => b[1].reduce((s, c) => s + c.n, 0) - a[1].reduce((s, c) => s + c.n, 0),
          );
          const cityCount = [...byCountry.values()].flat().length;
          return (
            <section key={region} id={region.toLowerCase().replace(/[^a-z]+/g, '-')} className="region">
              <h2>
                {region}
                <span className="meta">{cityCount} {cityCount === 1 ? 'city' : 'cities'} · {countries.length} {countries.length === 1 ? 'country' : 'countries'}</span>
              </h2>
              <div className={`countries${countries.length === 1 ? ' solo' : ''}`}>
                {countries.map(([country, cities]) => (
                  <div key={country} className="country">
                    {countries.length > 1 && <h3>{country}</h3>}
                    <ul>
                      {cities.map((c) => (
                        <li key={c.name}>
                          <Link href={`/communities/${c.slug}`}>
                            {c.name} <span className="n">{c.n}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <section className="cities-foot">
        <div className="wrap">
          <p>Not seeing your city?</p>
          <Link href="/communities/submit" className="cities-cta">
            List a community there <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}
