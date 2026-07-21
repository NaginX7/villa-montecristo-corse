import Link from 'next/link';
import {
  formatArticleDate,
  readingMinutes,
  type Article,
  type Block,
} from '@/lib/blog';
import { ImageSlot } from './ImageSlot';
import { BookingAside } from './BookingAside';

function BlockContent({ block }: { block: Block }) {
  switch (block.type) {
    case 'p':
      return <p className="mt-5 leading-[1.75] text-ink-mid">{block.text}</p>;

    case 'list':
      return (
        <ul className="mt-5 space-y-2.5">
          {block.items.map((item) => (
            <li key={item} className="flex gap-3 leading-[1.75] text-ink-mid">
              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta" />
              {item}
            </li>
          ))}
        </ul>
      );

    case 'quote':
      return (
        <blockquote className="mt-8 border-l-2 border-terracotta pl-6 font-serif text-2xl italic leading-snug text-ink">
          {block.text}
        </blockquote>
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
  }
}

export function ArticleTemplate({
  article,
  priceFrom,
}: {
  article: Article;
  priceFrom: number;
}) {
  const minutes = readingMinutes(article);

  return (
    <article className="bg-cream pb-24 pt-28 sm:pt-32">
      {/* En-tête : titre puis image de couverture pleine largeur */}
      <header className="mx-auto max-w-4xl px-5 sm:px-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-stone">
          <Link href="/blog" className="eyebrow text-terracotta hover:underline">
            {article.category}
          </Link>
          <span aria-hidden>·</span>
          <time dateTime={article.date}>{formatArticleDate(article.date)}</time>
          <span aria-hidden>·</span>
          <span>{minutes} min de lecture</span>
        </div>

        <h1 className="mt-5 font-serif text-4xl leading-[1.1] text-ink sm:text-5xl lg:text-6xl">
          {article.title}
        </h1>

        <p className="mt-6 text-lg leading-relaxed text-ink-mid">{article.excerpt}</p>
      </header>

      <div className="mx-auto mt-10 max-w-container px-5 sm:px-8">
        <ImageSlot
          src={article.cover.src}
          alt={article.cover.alt}
          ratio="aspect-[21/9]"
          priority
          sizes="100vw"
        />
      </div>

      {/* Corps : article à gauche, encart de réservation collant à droite */}
      <div className="mx-auto mt-14 grid max-w-container grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <div className="min-w-0">
          {/* Table des matières, dérivée des sections : elle ne peut pas
              se désynchroniser des titres réellement présents. */}
          <nav
            aria-label="Sommaire de l’article"
            className="rounded-ui bg-sand p-6 sm:p-8"
          >
            <h2 className="eyebrow text-terracotta">Au sommaire</h2>
            <ol className="mt-4 space-y-2.5">
              {article.sections.map((section, i) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="flex gap-3 text-ink-mid transition-colors hover:text-terracotta"
                  >
                    <span className="font-serif text-terracotta">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {article.sections.map((section) => (
            <section key={section.id} className="mt-14 scroll-mt-28" id={section.id}>
              <h2 className="font-serif text-3xl leading-tight text-ink sm:text-4xl">
                {section.title}
              </h2>
              {section.blocks.map((block, i) => (
                <BlockContent key={i} block={block} />
              ))}
            </section>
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
