import type { Metadata } from 'next';
import Link from 'next/link';
import { formatArticleDate, readingMinutes, truncateWords } from '@/lib/blog';
import { listPublishedArticles } from '@/lib/db/articles';
import { ImageSlot } from '@/components/blog/ImageSlot';
import { Footer } from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Le journal de la villa | Villa Monte-Cristo',
  description:
    'Nos conseils pour préparer votre séjour en Corse : plages de la Costa Verde, randonnées, adresses autour de Moriani et de Talasani.',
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
            Préparer son séjour en <em className="italic text-terracotta">Corse</em>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-mid">
            Nos conseils et nos adresses pour profiter de la Costa Verde, des plages de
            Moriani aux villages de la Castagniccia.
          </p>

          {posts.length === 0 ? (
            <p className="mt-14 rounded-ui bg-sand px-6 py-8 text-ink-mid">
              Les premiers articles arrivent bientôt.
            </p>
          ) : (
            <div className="mt-14 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <article key={post.slug} className="group">
                  <Link href={`/blog/${post.slug}`} className="block">
                    <ImageSlot
                      src={post.cover.src}
                      alt={post.cover.alt}
                      ratio="aspect-[3/2]"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="transition-opacity group-hover:opacity-90"
                    />
                    <p className="mt-5 flex flex-wrap items-center gap-x-2.5 text-xs text-stone">
                      <span className="eyebrow text-terracotta">{post.category}</span>
                      <span aria-hidden>·</span>
                      <time dateTime={post.publishedAt ?? post.createdAt}>
                        {formatArticleDate(post.publishedAt ?? post.createdAt)}
                      </time>
                      <span aria-hidden>·</span>
                      <span>{readingMinutes(post.blocks)} min</span>
                    </p>
                    <h2 className="mt-2 font-serif text-2xl leading-snug text-ink transition-colors group-hover:text-terracotta">
                      {post.title}
                    </h2>
                    <p className="mt-2 leading-relaxed text-ink-mid">
                      {truncateWords(post.excerpt, 30)}
                    </p>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
      <Footer />
    </main>
  );
}
