// components/communities/CitySeo.tsx — the crawlable half of a city page.
//
// The marketplace itself is a client component built for filtering, which
// leaves a city page with almost no indexable prose. This server component
// adds the intro, the category spread, an FAQ and the JSON-LD underneath it.
// It is also genuinely useful to a reader who has scrolled to the bottom
// without finding anything — hence the links out to other cities.
import Link from 'next/link';
import { CATEGORY_META } from '@/data/communities';
import type { Community } from '@/data/communities';
import { slugForCity } from '@/lib/communities';
import {
  breadcrumbLd, cityFacts, cityFaqs, cityIntro, faqLd, itemListLd, monthYear,
  MIN_FOR_CATEGORY_PAGE,
} from '@/lib/communities/seo';

export function CitySeo({
  city, rows, nearby,
}: {
  city: string;
  rows: Community[];
  /** Other cities worth a link, biggest first. */
  nearby: string[];
}) {
  const f = cityFacts(city, rows);
  if (!f.total) return null;

  const faqs = cityFaqs(f);
  const live = rows.filter((c) => c.status === 'approved');
  const ld = [
    breadcrumbLd([
      { name: 'Home', path: '/' },
      { name: 'Cities', path: '/cities' },
      { name: f.label, path: `/communities/${f.slug}` },
    ]),
    itemListLd(`Communities in ${f.label}`, live),
    faqLd(faqs),
  ];

  return (
    <section className="cop-seo" aria-labelledby="cop-seo-h">
      <div className="wrap">
        <h2 id="cop-seo-h">Communities in {f.label}</h2>
        <p className="cop-seo-intro">{cityIntro(f)}</p>

        <h3>What people do in {f.label}</h3>
        <ul className="cop-seo-cats">
          {f.byCategory.map(([key, n]) => {
            const meta = CATEGORY_META[key as keyof typeof CATEGORY_META];
            const deep = n >= MIN_FOR_CATEGORY_PAGE;
            const text = `${meta?.label ?? key} (${n})`;
            return (
              <li key={key}>
                {deep ? (
                  <Link href={`/communities/${f.slug}/${key}`}>{text}</Link>
                ) : (
                  <span>{text}</span>
                )}
              </li>
            );
          })}
        </ul>

        <h3>Start here</h3>
        <ul className="cop-seo-cats">
          <li><Link href={`/communities/${f.slug}/this-weekend`}>Things to do this weekend in {f.label}</Link></li>
          <li><Link href={`/communities/${f.slug}/new-in-town`}>New in {f.label}?</Link></li>
        </ul>

        <h3>Questions people ask about {f.label}</h3>
        <dl className="cop-seo-faq">
          {faqs.map((q) => (
            <div key={q.q}>
              <dt>{q.q}</dt>
              <dd>{q.a}</dd>
            </div>
          ))}
        </dl>

        {nearby.length > 0 && (
          <>
            <h3>Other cities</h3>
            <ul className="cop-seo-cities">
              {nearby.map((c) => (
                <li key={c}>
                  <Link href={`/communities/${slugForCity(c)}`}>{c}</Link>
                </li>
              ))}
              <li><Link href="/cities">All cities</Link></li>
            </ul>
          </>
        )}

        <p className="cop-seo-foot">
          Listings in {f.label} last reviewed {monthYear()}. Run a group here?{' '}
          <Link href="/communities/submit">List it free</Link> — no paid placement, ever.
        </p>
      </div>

      <script
        type="application/ld+json"
        // Server-rendered from our own data; no user input reaches this.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }}
      />
    </section>
  );
}
