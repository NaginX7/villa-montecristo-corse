import Link from 'next/link';
import type { Article } from '@/lib/blog';

/** Maillage vers 2-3 articles du blog, choisis par l'appelant (voir
 *  `pickRelatedArticles`). Même habillage que le bloc « Poursuivez la
 *  lecture » des articles, pour rester cohérent visuellement. */
export function RelatedArticles({ articles }: { articles: Article[] }) {
  if (articles.length === 0) return null;

  return (
    <section className="mt-14">
      <h2 className="eyebrow text-terracotta">Pour préparer votre séjour</h2>
      <ul className="mt-5 space-y-5">
        {articles.map((a) => (
          <li key={a.slug}>
            <Link href={`/blog/${a.slug}`} className="group block">
              <p className="eyebrow text-stone">{a.category}</p>
              <p className="mt-1 font-serif text-xl leading-snug text-ink transition-colors group-hover:text-terracotta">
                {a.title}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
