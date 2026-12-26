// app/sitemap.ts — every page worth indexing, with lastModified taken from
// each listing's own last-checked date rather than the build time.
import type { MetadataRoute } from 'next';
import { COMMUNITIES } from '@/lib/communities/data';
import { CATEGORY_META } from '@/data/communities';
import { countByCity, slugForCity } from '@/lib/communities';
import { SITE_URL } from '@/lib/communities/site';

/** Thin pages hurt more than they help: a city × category needs real depth. */
const MIN_PER_CITY_CATEGORY = 5;

const iso = (s?: string | null) => {
  const d = s ? new Date(s) : null;
  return d && !Number.isNaN(d.getTime()) ? d : new Date();
};

export default function sitemap(): MetadataRoute.Sitemap {
  const live = COMMUNITIES.filter((c) => c.status === 'approved');
  const newest = (rows: typeof live) =>
    rows.reduce<Date>((acc, c) => {
      const d = iso(c.source?.verifiedOn);
      return d > acc ? d : acc;
    }, new Date(0));

  const out: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: newest(live), changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/cities`, lastModified: newest(live), changeFrequency: 'weekly', priority: 0.8 },
  ];

  // Cities that are real destinations (metro groups folded in, as the picker does)
  const cityCounts = countByCity(live);
  const cities = Object.entries(cityCounts)
    .filter(([city, n]) => n > 0 && city !== 'Online')
    .map(([city]) => city);

  for (const city of cities) {
    const inCity = live.filter((c) => c.city === city);
    // A city page we mark noindex must not be advertised here either.
    if (inCity.length < MIN_PER_CITY_CATEGORY) continue;
    out.push({
      url: `${SITE_URL}/communities/${slugForCity(city)}`,
      lastModified: newest(inCity.length ? inCity : live),
      changeFrequency: 'weekly',
      priority: 0.9,
    });

    // Editorial entry points. These apply their own filters and set noindex
    // when thin, so the sitemap has to apply the same test — submitting a URL
    // that then says noindex is an error in Search Console, not a nuance.
    const weekend = inCity.filter((c) => c.meets?.summary && /\b(sat|sun|weekend)/i.test(c.meets.summary));
    const newcomer = inCity.filter(
      (c) => c.audience?.level === 'beginner' || c.tags?.includes('beginner-friendly') || c.meets?.cadence === 'weekly',
    );
    for (const [leaf, rows] of [['this-weekend', weekend], ['new-in-town', newcomer]] as const) {
      if (rows.length < MIN_PER_CITY_CATEGORY) continue;
      out.push({
        url: `${SITE_URL}/communities/${slugForCity(city)}/${leaf}`,
        lastModified: newest(rows),
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }

    // city × category, only where there is enough to be worth a page
    const byCat = new Map<string, typeof live>();
    for (const c of inCity) {
      if (!byCat.has(c.category)) byCat.set(c.category, []);
      byCat.get(c.category)!.push(c);
    }
    for (const [category, rows] of byCat) {
      if (rows.length < MIN_PER_CITY_CATEGORY) continue;
      if (!(category in CATEGORY_META)) continue;
      out.push({
        url: `${SITE_URL}/communities/${slugForCity(city)}/${category}`,
        lastModified: newest(rows),
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }
  }

  for (const c of live) {
    out.push({
      url: `${SITE_URL}/communities/${c.slug}`,
      lastModified: iso(c.source?.verifiedOn),
      changeFrequency: 'monthly',
      priority: 0.6,
    });
  }

  return out;
}
