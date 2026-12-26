// components/communities/CityEdit.tsx — the shell behind /this-weekend and
// /new-in-town: a plain server-rendered list, no filters.
//
// Honesty note that shapes this whole file: we do not hold confirmed event
// dates. Stage 1 stripped ~700 baked-in "Next: <date>" strings because they had
// all gone stale. So "this weekend" cannot mean "these events are confirmed for
// Saturday" — it means "these groups' stated schedule falls at the weekend".
// The copy says exactly that, and every card sends you to the organiser to
// confirm. A page that promised more would be wrong by Monday.
import Link from 'next/link';
import { CATEGORY_META } from '@/data/communities';
import type { Community } from '@/data/communities';
import { scheduleLine } from '@/lib/communities/schedule';
import { breadcrumbLd, faqLd, itemListLd } from '@/lib/communities/seo';
import { slugForCity } from '@/lib/communities';

export type EditKind = 'this-weekend' | 'new-in-town';

export function CityEdit({
  city, label, kind, rows, faqs, intro, heading,
}: {
  city: string;
  label: string;
  kind: EditKind;
  rows: Community[];
  faqs: { q: string; a: string }[];
  intro: string;
  heading: string;
}) {
  const slug = slugForCity(city);
  const ld = [
    breadcrumbLd([
      { name: 'Home', path: '/' },
      { name: label, path: `/communities/${slug}` },
      { name: heading, path: `/communities/${slug}/${kind}` },
    ]),
    itemListLd(heading, rows),
    faqLd(faqs),
  ];

  return (
    <main className="cop-edit">
      <div className="wrap">
        <nav className="cop-edit-crumbs" aria-label="Breadcrumb">
          <Link href={`/communities/${slug}`}>{label}</Link> <span>/</span> {heading}
        </nav>

        <h1>{heading}</h1>
        <p className="cop-edit-intro">{intro}</p>

        <ol className="cop-edit-list">
          {rows.map((c) => {
            const when = scheduleLine(c.meets);
            return (
              <li key={c.slug}>
                <Link href={`/communities/${c.slug}`} className="cop-edit-card">
                  <span className="cop-edit-name">{c.name}</span>
                  <span className="cop-edit-meta">
                    {CATEGORY_META[c.category]?.label ?? c.category}
                    {c.area ? ` · ${c.area}` : ''}
                    {when ? ` · ${when}` : ''}
                  </span>
                  <span className="cop-edit-blurb">{c.tagline}</span>
                </Link>
              </li>
            );
          })}
        </ol>

        {rows.length === 0 && (
          <p className="cop-edit-empty">
            Nothing in {label} fits this yet.{' '}
            <Link href={`/communities/${slug}`}>See all communities in {label}</Link>.
          </p>
        )}

        <h2>Questions</h2>
        <dl className="cop-seo-faq">
          {faqs.map((q) => (
            <div key={q.q}>
              <dt>{q.q}</dt>
              <dd>{q.a}</dd>
            </div>
          ))}
        </dl>

        <p className="cop-seo-foot">
          <Link href={`/communities/${slug}`}>All communities in {label}</Link> ·{' '}
          <Link href="/communities/submit">List yours free</Link>
        </p>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }}
      />
    </main>
  );
}
