// app/communities/[cityOrSlug]/page.tsx
// One dynamic segment serves two shapes:
//   /communities/gurgaon       → the marketplace pre-filtered to a city
//   /communities/<slug>        → a listing's detail page
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Marketplace } from '@/components/communities/Marketplace';
import { DetailView } from '@/components/communities/DetailView';
import { CITY_SLUGS, paramsToFilters, DEFAULT_FILTERS, CATEGORY_META, cityLabel, cityPoolOf, countByCity, slugForCity } from '@/lib/communities';
import { getAllCommunities, getCityPayload, getCommunity } from '@/lib/communities/store';
import { CitySeo } from '@/components/communities/CitySeo';
import { cityFacts, cityTitle, cityDescription, MIN_FOR_CITY_INDEX } from '@/lib/communities/seo';
import { SITE_URL } from '@/lib/communities/site';

// New listings added in the admin get pages on demand.
export const dynamicParams = true;

type Params = { cityOrSlug: string };

// City pages are pre-rendered; listing pages (1,000+) render on first visit and are cached.
export function generateStaticParams(): Params[] {
  return [...new Set(Object.values(CITY_SLUGS))].map((c) => ({ cityOrSlug: slugForCity(c) }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { cityOrSlug } = await params;
  const city = CITY_SLUGS[decodeURIComponent(cityOrSlug).toLowerCase()];
  if (city) {
    const all = await getAllCommunities();
    const f = cityFacts(city, cityPoolOf(all, city));
    const title = cityTitle(f);
    const description = cityDescription(f);
    const url = `${SITE_URL}/communities/${slugForCity(city)}`;
    return {
      title,
      description,
      alternates: { canonical: url },
      openGraph: { title, description, url, type: 'website', siteName: 'Community of People' },
      twitter: { card: 'summary_large_image', title, description },
      // Too few listings to compete; still reachable, just not advertised.
      ...(f.total < MIN_FOR_CITY_INDEX ? { robots: { index: false, follow: true } } : {}),
    };
  }
  const c = await getCommunity(cityOrSlug);
  if (!c) return {};
  const title = `${c.name} — ${CATEGORY_META[c.category].label} in ${c.area ?? c.city}`;
  return {
    title: `${title} · Community of People`,
    description: c.tagline,
    alternates: { canonical: `${SITE_URL}/communities/${c.slug}` },
    openGraph: { title, description: c.tagline, url: `${SITE_URL}/communities/${c.slug}`, type: 'website', siteName: 'Community of People' },
    twitter: { card: 'summary', title, description: c.tagline },
  };
}

export default async function CityOrSlugPage({ params, searchParams }: { params: Promise<Params>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { cityOrSlug } = await params;
  const city = CITY_SLUGS[decodeURIComponent(cityOrSlug).toLowerCase()];
  if (city) {
    const sp = await searchParams;
    const initial = paramsToFilters(sp, { ...DEFAULT_FILTERS, city });
    const all = await getAllCommunities();
    const rows = cityPoolOf(all, city);
    // Other cities to link, biggest first, using the same grouped counts as the
    // picker so Delhi/Gurgaon/Noida are not triple-counted.
    const nearby = Object.entries(countByCity(all.filter((r) => r.status === 'approved')))
      .filter(([c, n]) => c !== city && n > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([c]) => c);
    return (
      <>
        <Marketplace key={city} initial={{ ...initial, city }} lockCity {...await getCityPayload(city)} />
        <CitySeo city={city} rows={rows} nearby={nearby} />
      </>
    );
  }
  const all = await getAllCommunities();
  const c = all.find((x) => x.slug === cityOrSlug);
  if (!c) notFound();
  return <DetailView c={c} all={cityPoolOf(all, c.city)} />;
}
