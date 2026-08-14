import type { Metadata } from 'next';
import { listPublishedArticles } from '@/lib/db/articles';
import { ArticleCard } from '@/components/blog/ArticleCard';
import { Footer } from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Le journal de la villa | Villa Monte-Cristo',
  description:
    'Le journal de la Villa Monte-Cristo : nos articles et récits au fil des saisons, entre conseils et coups de cœur de nos hôtes en Corse.',
  alternates: { canonical: '/blog' },
};

// Rendu a la demande : la liste vient de la base.
export const dynamic = 'force-dynamic';

export default async function BlogIndexPage() {
  const posts = await listPublishedArticles();

  return (
    <main>
      <section className="bg-cream pb-24 pt-28 sm:pt-32">
        <div className="mx-auto max-w-container px-5 sm:px-8">
          <p className="eyebrow text-terracotta">Le journal</p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight text-ink sm:text-5xl lg:text-6xl">
            Nos articles &amp; <em className="italic text-terracotta">récits</em>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-mid">
            Les coups de cœur de nos hôtes, nos conseils et les nouveautés autour de
            la villa — publiés au fil des saisons.
          </p>

          {posts.length === 0 ? (
            <p className="mt-14 rounded-ui bg-sand px-6 py-8 text-ink-mid">
              Les premiers articles arrivent bientôt.
            </p>
          ) : (
            <div className="mt-14 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <ArticleCard key={post.slug} post={post} />
              ))}
            </div>
          )}
        </div>
      </section>
      <Footer />
    </main>
  );
}
