import Link from 'next/link';
import { listPublishedArticles } from '@/lib/db/articles';
import { ArticleCard } from './blog/ArticleCard';
import { Reveal } from './Reveal';

/** Section « Nos derniers articles » de la page d'accueil : les 3 articles les
 *  plus récents, pour nourrir l'envie de la destination et créer un maillage
 *  interne vers le blog (SEO).
 *
 *  Pensée comme une rangée de 3 : si moins de 3 articles sont publiés, la
 *  section est masquée automatiquement plutôt que d'afficher une grille bancale. */
export async function HomeArticles() {
  const posts = (await listPublishedArticles()).slice(0, 3);
  if (posts.length < 3) return null;

  return (
    <section id="articles" className="bg-cream py-24 sm:py-32">
      <div className="mx-auto max-w-container px-5 sm:px-8">
        <Reveal>
          <p className="eyebrow text-terracotta">Le journal</p>
        </Reveal>
        <Reveal index={1}>
          <h2 className="mt-4 font-serif text-4xl text-ink sm:text-5xl">
            Nos derniers <em className="italic text-terracotta">articles</em>
          </h2>
        </Reveal>
        <Reveal index={2}>
          <p className="mt-6 max-w-2xl leading-relaxed text-ink-mid">
            Les coups de cœur de nos hôtes et nos conseils pour la Corse, publiés
            au fil des saisons.
          </p>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, i) => (
            <Reveal key={post.slug} index={i}>
              <ArticleCard post={post} headingLevel={3} />
            </Reveal>
          ))}
        </div>

        <Reveal index={2}>
          <div className="mt-12">
            <Link href="/blog" className="btn-outline">
              Voir tous les articles
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
