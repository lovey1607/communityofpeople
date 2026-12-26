// /communities/<city>/this-weekend
//
// Matches a real search ("things to do this weekend in gurgaon") without
// claiming confirmed events: we hold schedules, not dates. Selection is by what
// the organiser themselves published — a summary naming Saturday or Sunday.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CityEdit } from '@/components/communities/CityEdit';
import { getAllCommunities } from '@/lib/communities/store';
import { CITY_SLUGS, METRO_CITIES, cityLabel, cityPoolOf, slugForCity } from '@/lib/communities';
import { monthYear, MIN_FOR_CITY_INDEX } from '@/lib/communities/seo';
import { SITE_URL } from '@/lib/communities/site';

type Params = { cityOrSlug: string };

const WEEKEND = /\b(sat|sun|weekend)/i;

export function generateStaticParams(): Params[] {
  return METRO_CITIES.map((c) => ({ cityOrSlug: slugForCity(c) }));
}

async function load(cityOrSlug: string) {
  const city = CITY_SLUGS[decodeURIComponent(cityOrSlug).toLowerCase()];
  if (!city) return null;
  const rows = cityPoolOf(await getAllCommunities(), city)
    .filter((c) => c.status === 'approved' && c.city === city)
    .filter((c) => c.meets?.summary && WEEKEND.test(c.meets.summary))
    .sort((a, b) => a.name.localeCompare(b.name));
  return { city, label: cityLabel(city), rows };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { cityOrSlug } = await params;
  const d = await load(cityOrSlug);
  if (!d) return {};
  const title = `Things to do this weekend in ${d.label}: ${d.rows.length} groups that meet Sat & Sun | Community of People`;
  const description = `${d.rows.length} communities in ${d.label} whose regular meet-up falls on a Saturday or Sunday — run clubs, hikes, book clubs and more. Updated ${monthYear()}.`;
  const url = `${SITE_URL}/communities/${slugForCity(d.city)}/this-weekend`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'website', siteName: 'Community of People' },
    twitter: { card: 'summary_large_image', title, description },
    ...(d.rows.length < MIN_FOR_CITY_INDEX ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function ThisWeekendPage({ params }: { params: Promise<Params> }) {
  const { cityOrSlug } = await params;
  const d = await load(cityOrSlug);
  if (!d) notFound();

  return (
    <CityEdit
      city={d.city}
      label={d.label}
      kind="this-weekend"
      rows={d.rows}
      heading={`Things to do this weekend in ${d.label}`}
      intro={`These are the ${d.rows.length} communities in ${d.label} whose regular schedule falls on a Saturday or Sunday, as published by the organisers themselves. We list schedules, not confirmed dates — a group that meets most Sundays can still skip one for a festival or the weather — so open the join link and check before you set out. Everything here is free to join or pay-as-you-go on the day, and every link goes straight to the organiser's own group.`}
      faqs={[
        {
          q: `What is there to do this weekend in ${d.label}?`,
          a: `${d.rows.length} communities in ${d.label} meet on Saturdays or Sundays — running, hiking, books, board games, music and more. Each one publishes its own schedule; this page collects the weekend ones in a single list.`,
        },
        {
          q: `Do I need to book?`,
          a: `Almost never. Most of these groups run on WhatsApp or Instagram and you simply turn up, though a few ask you to message first so they know numbers. The listing tells you which, and the join link is the fastest way to ask.`,
        },
        {
          q: `Are these confirmed for this Saturday?`,
          a: `No — and we would rather say so than guess. We hold each group's usual schedule, not a confirmed calendar. Check the organiser's own channel, which the join link opens, before travelling.`,
        },
        {
          q: `Is there anything free?`,
          a: `Yes. Run clubs, walking groups and most meet-ups in ${d.label} cost nothing; where there is a fee it is usually a venue or equipment share on the day. Each listing shows what we know.`,
        },
      ]}
    />
  );
}
