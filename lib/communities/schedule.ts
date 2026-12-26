// lib/communities/schedule.ts — keep stale event dates off the page.
//
// ~700 listings were written with the next event baked into prose:
//     meets.summary = "Next: Mixer & Networking Meetup, Thu 3 Dec 2026"
// There is no date field to compare, so the date is parsed back out of the
// string. Once it is in the past the whole "Next:" line is dropped and the
// recurring schedule is shown instead — an advertised event that has already
// happened is worse than no date at all.
//
// Pure and dependency-free, so it runs the same at build time and per request.

const MONTHS: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

/** "Thu 3 Dec 2026" / "3 Dec 2026" / "Sat 21 Nov 2026" → UTC date, else null. */
export function parseEventDate(text: string): Date | null {
  const m = /(\d{1,2})\s+([A-Za-z]{3})[a-z]*\.?\s+(\d{4})/.exec(text);
  if (!m) return null;
  const day = Number(m[1]);
  const month = MONTHS[m[2].toLowerCase()];
  const year = Number(m[3]);
  if (month === undefined || !day || day > 31) return null;
  const d = new Date(Date.UTC(year, month, day));
  return Number.isNaN(d.getTime()) ? null : d;
}

/** A "Next: …" summary whose date has passed. Undated "Next:" lines are kept. */
export function isStaleNext(summary: string | null | undefined, now: Date = new Date()): boolean {
  if (!summary || !/^\s*Next:/i.test(summary)) return false;
  const when = parseEventDate(summary);
  if (!when) return false;
  // Compare whole days in UTC: an event today is still upcoming.
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return when.getTime() < today;
}

/**
 * What to show for a listing's schedule. Returns the recurring cadence once a
 * one-off "Next:" date has passed, and null when there is nothing honest left
 * to say — callers should render nothing rather than an empty line.
 */
export function scheduleLine(
  meets: { cadence?: string | null; summary?: string | null } | null | undefined,
  now: Date = new Date(),
): string | null {
  if (!meets) return null;
  const { cadence, summary } = meets;
  if (summary && !isStaleNext(summary, now)) return summary;

  // Stale, or no summary: fall back to the cadence in words.
  switch (cadence) {
    case 'weekly': return 'Meets weekly';
    case 'fortnightly': return 'Meets every other week';
    case 'monthly': return 'Meets monthly';
    case 'irregular': return 'Meets now and then — check the group';
    default: return null;
  }
}

/** ISO date of a still-upcoming event, for JSON-LD `Event`. Null otherwise. */
export function upcomingEventDate(
  meets: { summary?: string | null } | null | undefined,
  now: Date = new Date(),
): string | null {
  const s = meets?.summary;
  if (!s || !/^\s*Next:/i.test(s) || isStaleNext(s, now)) return null;
  const d = parseEventDate(s);
  return d ? d.toISOString().slice(0, 10) : null;
}

/**
 * The "activity signal" shown under Last checked. Many were written as
 * "Upcoming on Meetup: <event>, <date>" — once that date passes the line
 * advertises a finished event, so it is dropped and the plain fact that the
 * link was checked is left to stand on its own.
 */
export function activityLine(signal: string | null | undefined, now: Date = new Date()): string | null {
  if (!signal) return null;
  if (!/upcoming/i.test(signal)) return signal;
  const when = parseEventDate(signal);
  if (!when) return signal;
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return when.getTime() < today ? null : signal;
}
