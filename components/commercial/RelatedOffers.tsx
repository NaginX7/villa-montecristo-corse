import Link from 'next/link';
import { COMMERCIAL_PAGES } from '@/lib/commercial-pages';

/** Maillage croisé entre les pages commerciales : chacune renvoie vers les 3
 *  autres, jamais vers elle-même. */
export function RelatedOffers({ currentPath }: { currentPath: string }) {
  const others = COMMERCIAL_PAGES.filter((p) => p.path !== currentPath);
  if (others.length === 0) return null;

  return (
    <section className="mt-14">
      <h2 className="eyebrow text-terracotta">Nos autres séjours</h2>
      <ul className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
        {others.map((p) => (
          <li key={p.path}>
            <Link href={p.path} className="group block">
              <p className="font-serif text-xl leading-snug text-ink transition-colors group-hover:text-terracotta">
                {p.title}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-mid">{p.pitch}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
