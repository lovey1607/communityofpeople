// Share card for a city page. WhatsApp, Telegram and X all render this, and in
// India a pasted link is how most of these groups actually spread — a generic
// card wastes the one impression you get.
//
// No remote fonts or images: this renders at request time, and a fetch that
// fails here produces a broken card rather than a plain one.
import { ImageResponse } from 'next/og';
import { CITY_SLUGS, CATEGORY_META, cityPoolOf, type CommunityCategory } from '@/lib/communities';
import { getAllCommunities } from '@/lib/communities/store';
import { cityFacts, monthYear } from '@/lib/communities/seo';

export const alt = 'Communities on Community of People';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ cityOrSlug: string }> }) {
  const { cityOrSlug } = await params;
  const city = CITY_SLUGS[decodeURIComponent(cityOrSlug).toLowerCase()];

  let heading = 'Find your people';
  let sub = 'Real communities, with a direct link to join each one.';
  let chips: string[] = [];

  if (city) {
    const f = cityFacts(city, cityPoolOf(await getAllCommunities(), city));
    heading = `Find your people in ${f.label}`;
    sub = `${f.total} communities · updated ${monthYear()}`;
    chips = f.byCategory
      .slice(0, 4)
      .map(([k, n]) => `${CATEGORY_META[k as CommunityCategory]?.label ?? k} ${n}`);
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 76px',
          background: '#FFF7EC',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 13,
              background: '#E6232B',
              display: 'flex',
            }}
          />
          <div style={{ fontSize: 26, fontWeight: 700, color: '#1D1A17' }}>
            Community of People
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              fontSize: heading.length > 32 ? 64 : 74,
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: '-0.02em',
              color: '#1D1A17',
              maxWidth: 1000,
            }}
          >
            {heading}
          </div>
          <div style={{ fontSize: 30, color: '#4A443D', marginTop: 20 }}>{sub}</div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 12 }}>
            {chips.map((c) => (
              <div
                key={c}
                style={{
                  display: 'flex',
                  fontSize: 22,
                  color: '#4A443D',
                  border: '1px solid #EBDFCC',
                  background: '#fff',
                  borderRadius: 999,
                  padding: '10px 20px',
                }}
              >
                {c}
              </div>
            ))}
          </div>
          <div style={{ fontSize: 22, color: '#7A7169', display: 'flex' }}>
            communityofpeople.com
          </div>
        </div>
      </div>
    ),
    size,
  );
}
