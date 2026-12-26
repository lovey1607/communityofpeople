// components/communities/FooterLinks.tsx — the site-wide link grid.
//
// Server component on purpose: the counts come from the full listing set, and
// CopNav (where the rest of the footer lives) is a client component — putting
// this there would ship every listing to every visitor's browser to render a
// handful of links.
//
// It is also how a crawler reaches the city pages at all. Without it the only
// route in is the city picker, which is a client-side dropdown.
import Link from 'next/link';
import { CATEGORY_META } from '@/data/communities';
import type { CommunityCategory } from '@/data/communities';
import { METRO_CITIES, ONLINE_CITY, slugForCity } from '@/lib/communities';
import { getAllCommunities } from '@/lib/communities/store';
import { MIN_FOR_CATEGORY_PAGE, MIN_FOR_CITY_INDEX } from '@/lib/communities/seo';

export async function FooterLinks() {
  const live = (await getAllCommunities()).filter((c) => c.status === 'approved');

  // Counts per city, and per city x category, in one pass.
  const perCity = new Map<string, number>();
  const perPair = new Map<string, number>();
  for (const c of live) {
    if (c.city === ONLINE_CITY) continue;
    perCity.set(c.city, (perCity.get(c.city) ?? 0) + 1);
    const k = `${c.city}|${c.category}`;
    perPair.set(k, (perPair.get(k) ?? 0) + 1);
  }

  // Indian metros first (that is where the listings and the searches are),
  // then any other city with enough to be worth linking.
  // By size, not by the order the constant happens to list them — Pune has
  // twice Mumbai's listings and was being pushed below the fold.
  const metros = METRO_CITIES.filter((c) => (perCity.get(c) ?? 0) >= MIN_FOR_CITY_INDEX)
    .sort((a, b) => (perCity.get(b) ?? 0) - (perCity.get(a) ?? 0));
  const others = [...perCity.entries()]
    .filter(([c, n]) => !METRO_CITIES.includes(c) && n >= MIN_FOR_CITY_INDEX)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 18)
    .map(([c]) => c);

  const columns = metros.slice(0, 8).map((city) => ({
    city,
    cats: [...perPair.entries()]
      .filter(([k, n]) => k.startsWith(`${city}|`) && n >= MIN_FOR_CATEGORY_PAGE)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([k]) => k.split('|')[1] as CommunityCategory),
  }));

  if (!columns.length) return null;

  return (
    <nav className="cop-footlinks" aria-label="Communities by city">
      <div className="wrap">
        <div className="cop-footlinks-grid">
          {columns.map(({ city, cats }) => (
            <div key={city}>
              <h3>
                <Link href={`/communities/${slugForCity(city)}`}>{city}</Link>
              </h3>
              <ul>
                {cats.map((cat) => (
                  <li key={cat}>
                    <Link href={`/communities/${slugForCity(city)}/${cat}`}>
                      {CATEGORY_META[cat]?.label ?? cat} in {city}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {others.length > 0 && (
          <p className="cop-footlinks-more">
            <strong>More cities:</strong>{' '}
            {others.map((c, i) => (
              <span key={c}>
                {i > 0 && ' · '}
                <Link href={`/communities/${slugForCity(c)}`}>{c}</Link>
              </span>
            ))}
            {' · '}
            <Link href="/cities">see all</Link>
          </p>
        )}
      </div>
    </nav>
  );
}
