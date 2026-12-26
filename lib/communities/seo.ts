// lib/communities/seo.ts — titles, intros, FAQs and JSON-LD for city and
// city x category pages.
//
// Everything here is derived from the listings themselves. No sentence claims
// a number the data does not hold, so a page cannot drift from reality the way
// the old hard-coded "98 cities" did.
import type { Community } from '@/data/communities';
import { CATEGORY_META } from '@/data/communities';
import { cityLabel, slugForCity, ONLINE_CITY } from '@/lib/communities';
import { SITE_URL } from '@/lib/communities/site';

/** A page needs this many listings before it is worth generating at all. */
export const MIN_FOR_CATEGORY_PAGE = 5;
/** Below this, a city page is too thin to put in front of a searcher. */
export const MIN_FOR_CITY_INDEX = 5;

export const monthYear = (d = new Date()) =>
  d.toLocaleString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });

export type CityFacts = {
  city: string;
  label: string;
  slug: string;
  /** Groups that physically meet in this city — matches the city picker. */
  total: number;
  /** Online groups also shown on the page. Counted separately, never merged. */
  online: number;
  /** Shown on this page but meeting in a neighbouring city (Delhi NCR etc.). */
  nearbyInGroup: number;
  free: number;
  beginner: number;
  womenOnly: number;
  weekly: number;
  /** [categoryKey, count], biggest first. */
  byCategory: [string, number][];
};

export function cityFacts(city: string, rows: Community[]): CityFacts {
  const shown = rows.filter((c) => c.status === 'approved');
  // The headline number counts groups that meet in the city. Online groups are
  // on the page too, but calling them "in Gurgaon" would be a small lie that
  // compounds across 95 cities.
  // Only groups that meet in THIS city. Gurgaon and Delhi share one NCR pool,
  // so counting the pool gave both pages the same headline and the same text —
  // two near-identical pages competing with each other for different searches.
  const live = shown.filter((c) => c.city === city);
  const counts = new Map<string, number>();
  for (const c of live) counts.set(c.category, (counts.get(c.category) ?? 0) + 1);
  return {
    city,
    label: cityLabel(city),
    slug: slugForCity(city),
    total: live.length,
    online: shown.filter((c) => c.city === ONLINE_CITY).length,
    nearbyInGroup: shown.filter((c) => c.city !== city && c.city !== ONLINE_CITY).length,
    free: live.filter((c) => c.pricing?.type === 'free').length,
    beginner: live.filter(
      (c) => c.audience?.level === 'beginner' || c.tags?.includes('beginner-friendly'),
    ).length,
    womenOnly: live.filter((c) => c.audience?.gender === 'women').length,
    weekly: live.filter((c) => c.meets?.cadence === 'weekly').length,
    byCategory: [...counts.entries()].sort((a, b) => b[1] - a[1]),
  };
}

const label = (k: string) => CATEGORY_META[k as keyof typeof CATEGORY_META]?.label ?? k;
const list = (items: string[]) =>
  items.length <= 1
    ? (items[0] ?? '')
    : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

/* ── city page ─────────────────────────────────────────────────────────── */

export function cityTitle(f: CityFacts) {
  return `${f.total} communities in ${f.label} (updated ${monthYear()}) | Community of People`;
}

export function cityDescription(f: CityFacts) {
  const top = list(f.byCategory.slice(0, 3).map(([k]) => label(k).toLowerCase()));
  return `${f.total} active communities in ${f.label} — ${top} and more, checked ${monthYear()}. See schedules, areas and one-tap join links.`;
}

/** 80–120 words, written to be read, with every figure taken from the data. */
export function cityIntro(f: CityFacts): string {
  const top = list(f.byCategory.slice(0, 4).map(([k, n]) => `${label(k).toLowerCase()} (${n})`));
  const bits = [
    `${f.label} has ${f.total} communities listed here, across ${f.byCategory.length} kinds of thing to do — ${top}.`,
    f.free > 0 && f.beginner > 0
      ? `${f.free} of them cost nothing to join, and ${f.beginner} say outright that beginners are welcome.`
      : f.free > 0
        ? `${f.free} of them cost nothing to join.`
        : f.beginner > 0
          ? `${f.beginner} of them say outright that beginners are welcome.`
          : '',
    f.weekly > 0
      ? `${f.weekly} meet every week, so you are rarely more than a few days from the next one.`
      : '',
    f.nearbyInGroup > 0
      ? `This page also shows ${f.nearbyInGroup} groups in neighbouring cities that ${f.label} people regularly travel to${f.online > 0 ? `, and ${f.online} online` : ''}.`
      : f.online > 0
        ? `${f.online} more are online groups you can join from anywhere, listed here too.`
        : '',
    `Every listing links straight to the organiser's own group — WhatsApp, Instagram, Telegram, Meetup or their site — so joining takes one tap and we never sit in the middle.`,
    `Nothing here is paid placement, and each entry carries the date we last checked it.`,
  ];
  return bits.filter(Boolean).join(' ');
}

export function cityFaqs(f: CityFacts): { q: string; a: string }[] {
  const topCat = f.byCategory[0] ? label(f.byCategory[0][0]).toLowerCase() : 'groups';
  const out = [
    {
      q: `How do I make friends in ${f.label}?`,
      a: `Pick one group and go twice — the second visit is what turns a one-off into people who know your name.${f.weekly > 0 ? ` ${f.weekly} of the ${f.total} communities listed in ${f.label} meet every week, so you are rarely waiting long for the next one.` : ''} ${topCat.charAt(0).toUpperCase() + topCat.slice(1)} is the largest category here, so it is usually the easiest place to start.`,
    },
    {
      q: `Are there free communities in ${f.label}?`,
      a:
        f.free > 0
          ? `Yes — ${f.free} of the ${f.total} listings in ${f.label} are free to join. Filter by cost on this page to see only those. Some ask you to cover a venue or equipment share on the day; the listing says so where we know.`
          : `Most groups in ${f.label} ask you to cover the venue or equipment on the day rather than a membership fee. Each listing shows what we know about cost.`,
    },
    {
      q: `Which communities in ${f.label} are good if I have just moved?`,
      a:
        f.beginner > 0
          ? `${f.beginner} listings in ${f.label} are marked beginner-friendly, meaning the organiser says no experience is needed. Those tend to be the gentlest way in, along with anything that meets weekly at a fixed spot.`
          : `Look for anything that meets weekly at a fixed spot — a regular slot is the gentlest way in when you do not know anyone yet. Message the organiser first; most are glad to tell you what a first visit looks like.`,
    },
    {
      q: `Are there women-only groups in ${f.label}?`,
      a:
        f.womenOnly > 0
          ? `Yes — ${f.womenOnly} women-only ${f.womenOnly === 1 ? 'community is' : 'communities are'} listed in ${f.label}. Use the women-only filter to see them.`
          : `None are listed in ${f.label} yet. If you run one, list it free and we will add it.`,
    },
    {
      q: `How do I get my community listed in ${f.label}?`,
      a: `Send us the name, area, what it is, when you meet and your public join link. Listing is free, there is no paid placement, and you can ask us to update or remove it at any time.`,
    },
  ];
  return out;
}

/* ── city x category page ──────────────────────────────────────────────── */

export function catTitle(f: CityFacts, category: string, n: number) {
  return `${n} ${label(category)} in ${f.label} (updated ${monthYear()}) | Community of People`;
}

export function catDescription(f: CityFacts, category: string) {
  return `Free and paid ${label(category).toLowerCase()} in ${f.label}, checked ${monthYear()}. See schedules, locations and one-tap join links.`;
}

export function catHowToChoose(f: CityFacts, category: string): string[] {
  const l = label(category).toLowerCase();
  return [
    `Check when it meets, not just where. A ${l} group that meets weekly is far easier to stick with than one that meets when someone remembers.`,
    `Look at the area. ${f.label} is big enough that a 40-minute commute will quietly end your attendance by week three.`,
    `Read what the organiser says about level. Anything marked beginner-friendly means they expect people who have never done it before.`,
    `Open the join link before you commit. A live group with recent messages is a better signal than any description, including ours.`,
  ];
}

export function catFaqs(f: CityFacts, category: string, n: number): { q: string; a: string }[] {
  const l = label(category).toLowerCase();
  return [
    {
      q: `How many ${l} are there in ${f.label}?`,
      a: `${n} are listed here as of ${monthYear()}, each with a link to the organiser's own group. We add more as we verify them.`,
    },
    {
      q: `Are these ${l} free?`,
      a: `Some are, some ask you to cover the venue or kit on the day. Each listing shows what we know; where it says "ask organiser", the group has not published a price.`,
    },
    {
      q: `Can I join ${l} in ${f.label} as a complete beginner?`,
      a: `Yes. Look for the beginner-friendly marker, which means the organiser has said no experience is needed. Most groups would rather you turn up unprepared than not at all.`,
    },
    {
      q: `How do I know a listing is still active?`,
      a: `Every entry carries the date we last checked it and a note on what we saw — a recent post, an upcoming event or a live group. If a link dies, tell us and we will fix or remove it.`,
    },
  ];
}

/* ── structured data ───────────────────────────────────────────────────── */

export function breadcrumbLd(trail: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: t.name,
      item: `${SITE_URL}${t.path}`,
    })),
  };
}

export function itemListLd(name: string, rows: Community[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: rows.length,
    itemListElement: rows.slice(0, 50).map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${SITE_URL}/communities/${c.slug}`,
      name: c.name,
    })),
  };
}

export function faqLd(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}
