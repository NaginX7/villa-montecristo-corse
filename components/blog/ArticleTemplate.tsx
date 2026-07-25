import Link from 'next/link';
import {
  buildToc,
  formatArticleDate,
  readingMinutes,
  FAQ_ANCHOR,
  FAQ_TITLE,
  type Article,
  type Block,
} from '@/lib/blog';
import { renderRichText } from '@/lib/richtext';
import { ImageSlot } from './ImageSlot';
import { BookingAside } from './BookingAside';

function BlockContent({ block, anchor }: { block: Block; anchor: string }) {
  switch (block.type) {
    case 'heading':
      return (
        <h2
          id={anchor || undefined}
          className="mt-14 scroll-mt-28 font-serif text-3xl leading-tight text-ink sm:text-4xl"
        >
          {block.text}
        </h2>
      );

    case 'p':
      return (
        <p className="mt-5 leading-[1.75] text-ink-mid">
          {renderRichText(block.text)}
        </p>
      );

    case 'list':
      return (
        <ul className="mt-5 space-y-2.5">
          {block.items.map((item, i) => (
            <li key={i} className="flex gap-3 leading-[1.75] text-ink-mid">
              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta" />
              {renderRichText(item)}
            </li>
          ))}
        </ul>
      );

    case 'image':
      return (
        <figure className="mt-10">
          <ImageSlot src={block.src} alt={block.alt} />
          {block.caption && (
            <figcaption className="mt-3 text-sm text-stone">{block.caption}</figcaption>
          )}
        </figure>
      );

    case 'faq': {
      const items = block.items.filter((i) => i.q.trim());
      if (items.length === 0) return null;
      return (
        <section id={anchor || FAQ_ANCHOR} className="mt-14 scroll-mt-28">
          <h2 className="font-serif text-3xl leading-tight text-ink sm:text-4xl">
            {block.title.trim() || FAQ_TITLE}
          </h2>
          <div className="mt-6 divide-y divide-ink/10 border-t border-ink/10">
            {items.map((item, i) => (
              <details key={i} className="group py-4">
                <summary className="flex cursor-pointer items-center justify-between gap-4 font-medium text-ink marker:content-['']">
                  {item.q}
                  <span className="text-terracotta transition-transform group-open:rotate-45" aria-hidden>
                    +
                  </span>
                </summary>
                {item.a.trim() && (
                  <p className="mt-3 leading-[1.75] text-ink-mid">
                    {renderRichText(item.a)}
                  </p>
                )}
              </details>
            ))}
          </div>
        </section>
      );
    }
  }
}

export function ArticleTemplate({
  article,
  priceFrom,
}: {
  article: Article;
  priceFrom: number;
}) {
  const minutes = readingMinutes(article.blocks);
  const { toc, anchors } = buildToc(article.blocks);
  const dateShown = article.publishedAt ?? article.createdAt;

  return (
    <article className="bg-cream pb-24 pt-28 sm:pt-32">
      {/* Tout l'article vit dans la colonne de gauche ; l'encart de réservation
          occupe la colonne de droite dès le titre. En-tête, accroche et
          couverture sont donc alignés à gauche, comme le reste du contenu. */}
      <div className="mx-auto grid max-w-container grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <div className="min-w-0">
          <header>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-stone">
              <Link href="/blog" className="eyebrow text-terracotta hover:underline">
                {article.category}
              </Link>
              <span aria-hidden>·</span>
              <time dateTime={dateShown}>{formatArticleDate(dateShown)}</time>
              <span aria-hidden>·</span>
              <span>{minutes} min de lecture</span>
            </div>

            <h1 className="mt-5 font-serif text-4xl leading-[1.1] text-ink sm:text-5xl">
              {article.title}
            </h1>

            {article.excerpt && (
              <p className="mt-6 text-lg leading-relaxed text-ink-mid">
                {article.excerpt}
              </p>
            )}
          </header>

          <figure className="mt-8">
            <ImageSlot
              src={article.cover.src}
              alt={article.cover.alt || article.title}
              ratio="aspect-[16/9]"
              priority
              sizes="(max-width: 1024px) 100vw, 54rem"
            />
            {article.cover.caption && (
              <figcaption className="mt-3 text-sm text-stone">
                {article.cover.caption}
              </figcaption>
            )}
          </figure>

          {/* Table des matières dérivée des titres : elle ne peut pas se
              désynchroniser du contenu réellement publié. */}
          {toc.length > 0 && (
            <nav
              aria-label="Sommaire de l’article"
              className="mt-12 rounded-ui bg-sand p-6 sm:p-8"
            >
              <h2 className="eyebrow text-terracotta">Au sommaire</h2>
              <ol className="mt-4 space-y-2.5">
                {toc.map((entry, i) => (
                  <li key={entry.id}>
                    <a
                      href={`#${entry.id}`}
                      className="flex gap-3 text-ink-mid transition-colors hover:text-terracotta"
                    >
                      <span className="font-serif text-terracotta">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {entry.text}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          {article.blocks.map((block, i) => (
            <BlockContent key={i} block={block} anchor={anchors[i] ?? ''} />
          ))}

          <hr className="mt-16 border-ink/10" />
          <Link
            href="/blog"
            className="mt-8 inline-flex items-center gap-2 text-sm text-terracotta transition-colors hover:text-terracotta-dark"
          >
            ← Tous les articles
          </Link>
        </div>

        <BookingAside priceFrom={priceFrom} />
      </div>
    </article>
  );
}
