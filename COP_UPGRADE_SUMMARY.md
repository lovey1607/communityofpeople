# CoP SEO upgrade — what changed

Branch `cop-seo-upgrade`, 4 commits, **nothing pushed**. Built and verified
against a local server at each step; every number below was measured, not
estimated.

---

## 1. The site was overstating itself

This was not in the brief and is the most important thing in it.

`getCityPayload` sent the browser listings it then hid, **and counted them**.
Gurgaon's page said *138 communities*; 94 were reachable. Every city page, the
city picker and the homepage carried the same inflation — roughly **45%**.

A searcher who lands on "138 communities" and counts 94 leaves, and that is the
signal Google reads. Counts are now approved-only at the source, so the number
in the title is the number on the page.

Related: `/communities/delhi` and `/communities/gurgaon` both drew on the shared
NCR pool, so both said *80 communities* over the **same listings** — two
near-identical pages competing with each other. Each page now counts groups that
meet in that city (Gurgaon 35, Delhi 41, Noida 4) and says separately how many
of the listings shown are in neighbouring cities or online.

## 2. Issues from the brief

| # | Issue | State |
|---|---|---|
| 1.1–1.5 | Four factual errors + dead "Next:" dates | Fixed in Stage 1 (`e11fc03`) |
| 1.6 | ~700 stale baked-in event dates | Fixed — `lib/communities/schedule.ts` falls back to cadence once a date is past |
| 1.7 | "List free" / "Claim it" CTAs | Already present in nav and on listing pages |
| 1.8 | Per-listing photos | **Not done** — see open items |
| — | Last competitor-sourced listing | Marked Unverified per your fallback; competitor now appears nowhere in the codebase |
| — | Contact address | `hicommunityofpeople@gmail.com`, 10 places incl. structured data |

## 3. SEO

**City pages** (`/communities/<city>`) — unique title with live count and month,
description, canonical, OG and Twitter; crawlable intro, category spread,
5-question FAQ, cross-links. `BreadcrumbList` + `ItemList` + `FAQPage`.

**City × category** (`/communities/<city>/<category>`) — same, plus a "picking
one" section. Only combinations with **≥5 listings** are prerendered or
submitted; thinner ones stay reachable but `noindex, follow`.

**New editorial pages**, two per city:
- `/this-weekend` — groups whose published schedule names Sat/Sun. The copy
  states plainly that nothing is confirmed for a given weekend, because we hold
  schedules, not dates. Promising otherwise would be wrong by Monday.
- `/new-in-town` — beginner-friendly or weekly groups, weekly first.

**Canonical URLs** — 44 alternative city spellings (`bangalore`, `gurugram`,
`bombay`, `nyc`, `sf`, `madras`…) now redirect permanently, with their
`/<category>` children. Both forms previously served 200.

**Share cards** — `opengraph-image` per city, 1200×630, rendered from live
counts, no remote fonts. `metadataBase` was the bare domain while canonicals
used `www`, so og:image pointed at a redirecting host; both now derive from
`SITE_URL`.

**Internal links** — `FooterLinks` puts city and city×category links on every
page. This is the only crawlable route into the city pages, since the picker is
a client-side dropdown. Ordered by size, which moved Pune (47 listings) above
Mumbai (24).

### Verified
- `tsc --noEmit` clean; `next build` compiles
- sitemap **1,114 URLs**, no `noindex` URL submitted (12 sampled)
- structured data parsed as JSON on 6 page types, 0 failures
- 8 sampled sitemap URLs → all 200
- rendered copy carries no "0 of them…" clauses
- OG images render (checked visually, not just byte count)

---

## 4. Open items

**Content, and the real constraint.** Mumbai has 24 listings and Jaipur 14.
No amount of markup fixes a thin page: research is what moves those, and it
cannot be faked from here.

Also outstanding: per-listing photos (1.8), share buttons, the 1080×1920
featured badge, request-your-city form, join-tap tracking, `/admin/stats`,
print view, and `next/image` + Lighthouse.

**Before this goes live:** `/communities/submit/form` writes nowhere unless
`DATABASE_URL` is set on the communityofpeople Vercel project. The WhatsApp
route works regardless. `GOOGLE_SITE_VERIFICATION` is read if set, skipped if
not.
