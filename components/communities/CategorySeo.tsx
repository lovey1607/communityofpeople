// components/communities/CategorySeo.tsx — crawlable content for a
// /communities/<city>/<category> page: the long-tail that actually gets typed
// into search ("book clubs in pune", "run clubs gurgaon").
import Link from 'next/link';
import { CATEGORY_META } from '@/data/communities';
import type { Community, CommunityCategory } from '@/data/communities';
import { slugForCity, ONLINE_CITY } from '@/lib/communities';
import {
  breadcrumbLd, catFaqs, catHowToChoose, cityFacts, faqLd, itemListLd, monthYear,
  MIN_FOR_CATEGORY_PAGE,
} from '@/lib/communities/seo';

export function CategorySeo({
  city, category, rows, siblings,
}: {
  city: string;
  category: CommunityCategory;
  /** Every listing in this city, any category. */
  rows: Community[];
  /** Other categories in this city with enough listings to link. */
  siblings: [string, number][];
}) {
  const f = cityFacts(city, rows);
  const live = rows.filter((c) => c.status === 'approved' && c.category === category && c.city === city);
  if (!live.length) return null;

  const meta = CATEGORY_META[category];
  const label = meta?.label ?? category;
  const faqs = catFaqs(f, category, live.length);
  const ld = [
    breadcrumbLd([
      { name: 'Home', path: '/' },
      { name: f.label, path: `/communities/${f.slug}` },
      { name: label, path: `/communities/${f.slug}/${category}` },
    ]),
    itemListLd(`${label} in ${f.label}`, live),
    faqLd(faqs),
  ];

  return (
    <section className="cop-seo" aria-labelledby="cop-seo-h">
      <div className="wrap">
        <h2 id="cop-seo-h">{label} in {f.label}</h2>
        <p className="cop-seo-intro">
          {live.length} {label.toLowerCase()} {live.length === 1 ? 'is' : 'are'} listed in {f.label},
          checked {monthYear()}. Each one links straight to the organiser&rsquo;s own group, so you
          join where the group already talks rather than through us. Nothing here is paid placement.
        </p>

        <h3>Picking one</h3>
        <ul className="cop-seo-tips">
          {catHowToChoose(f, category).map((t) => <li key={t}>{t}</li>)}
        </ul>

        <h3>Questions about {label.toLowerCase()} in {f.label}</h3>
        <dl className="cop-seo-faq">
          {faqs.map((q) => (
            <div key={q.q}>
              <dt>{q.q}</dt>
              <dd>{q.a}</dd>
            </div>
          ))}
        </dl>

        {siblings.length > 0 && (
          <>
            <h3>Other things to do in {f.label}</h3>
            <ul className="cop-seo-cats">
              {siblings.map(([key, n]) => {
                const m = CATEGORY_META[key as CommunityCategory];
                const text = `${m?.label ?? key} (${n})`;
                return (
                  <li key={key}>
                    {n >= MIN_FOR_CATEGORY_PAGE ? (
                      <Link href={`/communities/${slugForCity(city)}/${key}`}>{text}</Link>
                    ) : (
                      <span>{text}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}

        <p className="cop-seo-foot">
          <Link href={`/communities/${f.slug}`}>All {f.total} communities in {f.label}</Link> ·{' '}
          <Link href="/communities/submit">List yours free</Link>
        </p>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }}
      />
    </section>
  );
}
