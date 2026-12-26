// lib/communities/site.ts — the canonical origin, in one place.
// APP_URL is already set in Vercel for verification links; fall back to the
// production host so sitemap and canonicals are never relative or localhost.
export const SITE_URL = (process.env.APP_URL || 'https://www.communityofpeople.com').replace(/\/$/, '');
