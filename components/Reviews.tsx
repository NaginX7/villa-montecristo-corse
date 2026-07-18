'use client';

import { villaData } from '@/lib/content';
import { Reveal } from './Reveal';

function Stars() {
  return (
    <span className="text-terracotta" aria-hidden>
      ★★★★★
    </span>
  );
}

export function Reviews() {
  return (
    <section id="reviews" className="bg-cream py-24 sm:py-32">
      <div className="mx-auto max-w-container px-5 sm:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Reveal>
              <p className="eyebrow text-terracotta">Avis vérifiés</p>
            </Reveal>
            <Reveal index={1}>
              <h2 className="mt-4 font-serif text-4xl text-ink sm:text-5xl">
                Ils sont déjà <em className="italic text-terracotta">revenus</em>
              </h2>
            </Reveal>
          </div>
          <Reveal index={2}>
            <div className="text-right">
              <p className="font-serif text-5xl text-ink">
                {villaData.rating.toFixed(1).replace('.', ',')}
                <span className="text-2xl text-stone"> / 5</span>
              </p>
              <p className="mt-1 text-sm text-stone">
                <Stars /> · {villaData.reviewCount} avis
              </p>
            </div>
          </Reveal>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {villaData.reviews.map((review, i) => (
            <Reveal key={review.author} index={i} className="h-full">
              <figure className="relative flex h-full flex-col rounded-ui bg-sand p-8">
                <span
                  className="pointer-events-none absolute right-6 top-2 font-serif text-7xl leading-none text-terracotta/30"
                  aria-hidden
                >
                  ”
                </span>
                <Stars />
                <blockquote className="mt-4 flex-1 font-serif text-xl italic leading-relaxed text-ink-mid">
                  {review.text}
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-terracotta text-sm font-medium text-cream">
                    {review.initials}
                  </span>
                  <span>
                    <span className="block text-sm font-medium text-ink">
                      {review.author}
                    </span>
                    <span className="block text-xs text-stone">{review.origin}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
