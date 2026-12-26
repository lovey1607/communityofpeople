// /communities/<city>/new-in-town
//
// For the person who just moved and knows nobody — a big, steady search in
// every Indian metro. Selection is deliberately narrow: groups the organiser
// has marked beginner-friendly, or that meet weekly, because a regular slot is
// what actually turns strangers into people who know your name.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CityEdit } from '@/components/communities/CityEdit';
import { getAllCommunities } from '@/lib/communities/store';
import { CITY_SLUGS, METRO_CITIES, cityLabel, cityPoolOf, slugForCity } from '@/lib/communities';
import { monthYear, MIN_FOR_CITY_INDEX } from '@/lib/communities/seo';
import { SITE_URL } from '@/lib/communities/site';

type Params = { cityOrSlug: string };

export function generateStaticParams(): Params[] {
  return METRO_CITIES.map((c) => ({ cityOrSlug: slugForCity(c) }));
}

async function load(cityOrSlug: string) {
  const city = CITY_SLUGS[decodeURIComponent(cityOrSlug).toLowerCase()];
  if (!city) return null;
  const rows = cityPoolOf(await getAllCommunities(), city)
    .filter((c) => c.status === 'approved' && c.city === city)
    .filter(
      (c) =>
        c.audience?.level === 'beginner' ||
        c.tags?.includes('beginner-friendly') ||
        c.meets?.cadence === 'weekly',
    )
    // Weekly first: turning up twice is the whole trick.
    .sort((a, b) => {
      const w = (c: typeof a) => (c.meets?.cadence === 'weekly' ? 0 : 1);
      return w(a) - w(b) || a.name.localeCompare(b.name);
    });
  return { city, label: cityLabel(city), rows };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { cityOrSlug } = await params;
  const d = await load(cityOrSlug);
  if (!d) return {};
  const title = `New in ${d.label}? ${d.rows.length} communities that are easy to walk into | Community of People`;
  const description = `Just moved to ${d.label}? ${d.rows.length} beginner-friendly and weekly groups where turning up alone is normal. Updated ${monthYear()}.`;
  const url = `${SITE_URL}/communities/${slugForCity(d.city)}/new-in-town`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'website', siteName: 'Community of People' },
    twitter: { card: 'summary_large_image', title, description },
    ...(d.rows.length < MIN_FOR_CITY_INDEX ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function NewInTownPage({ params }: { params: Promise<Params> }) {
  const { cityOrSlug } = await params;
  const d = await load(cityOrSlug);
  if (!d) notFound();

  return (
    <CityEdit
      city={d.city}
      label={d.label}
      kind="new-in-town"
      rows={d.rows}
      heading={`New in ${d.label}?`}
      intro={`Moving somewhere you know nobody is mostly a logistics problem: you need a reason to be in the same room as the same people, more than once. These ${d.rows.length} communities in ${d.label} are the ones where that is easiest — either the organiser says beginners are welcome, or the group meets every week, so a missed Saturday is not a missed chance. Turning up on your own is normal at all of them. Pick one, go twice, and judge it after the second visit rather than the first.`}
      faqs={[
        {
          q: `How do I meet people in ${d.label} after moving?`,
          a: `Join one group that meets weekly and go twice. The second visit is where it changes — people start recognising you, and the small talk has somewhere to start. Trying six groups once each is the common mistake and it rarely works.`,
        },
        {
          q: `Is it strange to turn up alone?`,
          a: `No. Most people at these groups came on their own the first time, and run clubs and board-game nights in particular are built around strangers arriving. Message the organiser on the join link if you want to say you are new; they are usually glad to look out for you.`,
        },
        {
          q: `What if I am not sporty?`,
          a: `Plenty here has nothing to do with fitness — book clubs, board games, film, music, volunteering and creative groups all appear in ${d.label}. Use the category filter on the main ${d.label} page to narrow it down.`,
        },
        {
          q: `How much does it cost?`,
          a: `Most are free or pay-as-you-go on the day. Where a group charges, it is usually to cover a venue or equipment, and the listing says so where we know.`,
        },
      ]}
    />
  );
}
