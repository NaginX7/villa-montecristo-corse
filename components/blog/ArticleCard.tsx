import Link from 'next/link';
import {
  formatArticleDate,
  readingMinutes,
  truncateWords,
  type Article,
} from '@/lib/blog';
import { ImageSlot } from './ImageSlot';

/** Carte d'article, partagée entre la liste /blog et la section « Préparer son
 *  séjour » de la page d'accueil.
 *
 *  `headingLevel` ajuste le niveau du titre selon le contexte : h2 sous le h1 de
 *  la page blog, h3 sous le h2 de la section home. */
export function ArticleCard({
  post,
  headingLevel = 2,
}: {
  post: Article;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 3 ? 'h3' : 'h2';
  return (
    <article className="group">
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
        <Heading className="mt-2 font-serif text-2xl leading-snug text-ink transition-colors group-hover:text-terracotta">
          {post.title}
        </Heading>
        <p className="mt-2 leading-relaxed text-ink-mid">
          {truncateWords(post.excerpt, 30)}
        </p>
      </Link>
    </article>
  );
}
