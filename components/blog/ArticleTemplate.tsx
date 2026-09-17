import { Fragment } from 'react';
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
import { getArticleConversions, type ConversionInsert } from '@/lib/blog-conversion';
import { renderRichText } from '@/lib/richtext';
import { ImageSlot } from './ImageSlot';
import { BookingAside } from './BookingAside';
import { FaqAccordion } from './FaqAccordion';
import { ArticleCta } from './ArticleCta';
import { NearbyStay } from './NearbyStay';

function ConversionInsertBlock({ insert }: { insert: ConversionInsert }) {
  if (insert.kind === 'nearbyStay') {
    return (
      <NearbyStay
        description={insert.description}
        href={insert.href}
        linkLabel={insert.linkLabel}
      />
    );
  }
  return (
    <ArticleCta
      title={insert.title}
      text={insert.text}
      href={insert.href}
      linkLabel={insert.linkLabel}
    />
  );
}

/** Répartit les encarts de conversion sur les titres de section de
 *  l'article : chaque encart vise le titre le plus proche de sa fraction
 *  cible (après le premier, pour ne jamais s'intercaler avant toute
 *  section), afin de toujours tomber sur une rupture naturelle plutôt qu'au
 *  milieu d'un développement. Sans titre disponible après le premier,
 *  l'article ne reçoit aucun encart plutôt qu'un placement arbitraire. */
function groupConversionsByBlockIndex(
  blocks: Block[],
  inserts: ConversionInsert[]
): Map<number, ConversionInsert[]> {
  const headingIndices = blocks.reduce<number[]>((acc, block, i) => {
    if (block.type === 'heading' && i > 0) acc.push(i);
    return acc;
  }, []);

  const byIndex = new Map<number, ConversionInsert[]>();
  if (headingIndices.length === 0) return byIndex;

  for (const insert of inserts) {
    const target = blocks.length * insert.afterFraction;
    const index =
      headingIndices.find((i) => i >= target) ?? headingIndices[headingIndices.length - 1];
    const list = byIndex.get(index) ?? [];
    list.push(insert);
    byIndex.set(index, list);
  }

  return byIndex;
}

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
              {/* Le texte (et sa mise en forme) doit vivre dans UN seul enfant
                  flex : sinon chaque segment gras/italique devient une colonne
                  espacée par gap-3 et la puce se disloque au retour à la ligne. */}
              <span className="min-w-0">{renderRichText(item)}</span>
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
          <FaqAccordion items={items} />
        </section>
      );
    }
  }
}

export function ArticleTemplate({
  article,
  priceFrom,
  related = [],
}: {
  article: Article;
  priceFrom: number;
  /** Articles frères, pour le maillage interne (grappe de contenu). */
  related?: Article[];
}) {
  const minutes = readingMinutes(article.blocks);
  const { toc, anchors } = buildToc(article.blocks);
  const dateShown = article.publishedAt ?? article.createdAt;
  const conversionsByIndex = groupConversionsByBlockIndex(
    article.blocks,
    getArticleConversions(article.slug)
  );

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
            <Fragment key={i}>
              {conversionsByIndex.get(i)?.map((insert, j) => (
                <ConversionInsertBlock key={j} insert={insert} />
              ))}
              <BlockContent block={block} anchor={anchors[i] ?? ''} />
            </Fragment>
          ))}

          <hr className="mt-16 border-ink/10" />

          {/* Maillage interne : chaque article renvoie vers ses frères et vers
              la page pilier — c'est ce qui construit la grappe de contenu. */}
          {related.length > 0 && (
            <section className="mt-10">
              <h2 className="eyebrow text-terracotta">Poursuivez la lecture</h2>
              <ul className="mt-5 space-y-5">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link href={`/blog/${r.slug}`} className="group block">
                      <p className="eyebrow text-stone">{r.category}</p>
                      <p className="mt-1 font-serif text-xl leading-snug text-ink transition-colors group-hover:text-terracotta">
                        {r.title}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-terracotta transition-colors hover:text-terracotta-dark"
            >
              ← Tous les articles
            </Link>
            <Link
              href="/decouvrir-la-region"
              className="inline-flex items-center gap-2 text-terracotta transition-colors hover:text-terracotta-dark"
            >
              Découvrir la région <span aria-hidden>→</span>
            </Link>
          </div>
        </div>

        <BookingAside priceFrom={priceFrom} />
      </div>
    </article>
  );
}
