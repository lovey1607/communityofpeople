// app/communities/[city]/[category]/page.tsx — e.g. /communities/gurgaon/running
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Marketplace } from '@/components/communities/Marketplace';
import { CategorySeo } from '@/components/communities/CategorySeo';
import { getAllCommunities, getCityPayload } from '@/lib/communities/store';
import { CITY_SLUGS, CATEGORY_META, CATEGORY_ORDER, METRO_CITIES, paramsToFilters, DEFAULT_FILTERS, cityLabel, cityPoolOf, slugForCity, ONLINE_CITY, type CommunityCategory } from '@/lib/communities';
import { cityFacts, catTitle, catDescription, MIN_FOR_CATEGORY_PAGE } from '@/lib/communities/seo';
import { SITE_URL } from '@/lib/communities/site';

type Params = { cityOrSlug: string; category: string };

export async function generateStaticParams(): Promise<Params[]> {
  const all = await getAllCommunities();
  const out: Params[] = [];
  // Only metro x category combinations with enough listings to be worth a page
  // of their own are pre-rendered. The rest still work on first visit, they are
  // just not advertised — a page with two entries competes badly and dilutes the
  // ones that are good.
  for (const city of METRO_CITIES) {
    const pool = cityPoolOf(all, city).filter((c) => c.status === 'approved');
    for (const cat of CATEGORY_ORDER) {
      if (cat === 'all') continue;
      if (pool.filter((c) => c.category === cat).length >= MIN_FOR_CATEGORY_PAGE) {
        out.push({ cityOrSlug: slugForCity(city), category: cat });
      }
    }
  }
  return out;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { cityOrSlug, category } = await params;
  const city = CITY_SLUGS[decodeURIComponent(cityOrSlug).toLowerCase()];
  const meta = CATEGORY_META[category as CommunityCategory];
  if (!city || !meta) return {};

  const all = await getAllCommunities();
  const pool = cityPoolOf(all, city);
  const n = pool.filter((c) => c.status === 'approved' && c.category === category && c.city === city).length;
  const f = cityFacts(city, pool);
  const title = catTitle(f, category, n);
  const description = catDescription(f, category);
  const url = `${SITE_URL}/communities/${slugForCity(city)}/${category}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'website', siteName: 'Community of People' },
    twitter: { card: 'summary_large_image', title, description },
    // A page with a handful of listings is useful to a person who filtered their
    // way here, but too thin to put in front of a searcher.
    ...(n < MIN_FOR_CATEGORY_PAGE ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function CityCategoryPage({ params, searchParams }: { params: Promise<Params>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { cityOrSlug, category } = await params;
  const city = CITY_SLUGS[decodeURIComponent(cityOrSlug).toLowerCase()];
  if (!city || !(category in CATEGORY_META)) notFound();
  const sp = await searchParams;
  const initial = paramsToFilters(sp, { ...DEFAULT_FILTERS, city, category: category as CommunityCategory });

  const all = await getAllCommunities();
  const rows = cityPoolOf(all, city);
  const live = rows.filter((c) => c.status === 'approved');
  const siblings = [...live.reduce((m, c) => m.set(c.category, (m.get(c.category) ?? 0) + 1), new Map<string, number>())]
    .filter(([k]) => k !== category)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  return (
    <>
      <Marketplace
        key={`${city}-${category}`}
        initial={{ ...initial, city, category: category as CommunityCategory }}
        lockCity
        {...await getCityPayload(city)}
      />
      <CategorySeo city={city} category={category as CommunityCategory} rows={rows} siblings={siblings} />
    </>
  );
}
