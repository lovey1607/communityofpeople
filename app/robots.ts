// app/robots.ts — allow everything, point at the sitemap.
import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/communities/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
