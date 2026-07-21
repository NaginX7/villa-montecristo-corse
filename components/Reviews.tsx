'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { villaData } from '@/lib/content';
import { Reveal } from './Reveal';

const AUTOPLAY_MS = 6000;

function Stars() {
  return (
    <span className="text-terracotta" aria-hidden>
      ★★★★★
    </span>
  );
}

export function Reviews() {
  const reviews = villaData.reviews;
  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(3);
  const [paused, setPaused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Nombre de cartes visibles selon la largeur. Le carrousel avance d'un
  // écran complet plutôt que d'une carte : sinon on relit ce qu'on vient de voir.
  useEffect(() => {
    const compute = () => {
      const w = window.innerWidth;
      setPerPage(w >= 1024 ? 3 : w >= 640 ? 2 : 1);
    };
    compute();
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, []);

  const pageCount = Math.max(1, Math.ceil(reviews.length / perPage));

  // Si la largeur change, l'index courant peut sortir des bornes.
  useEffect(() => {
    setPage((p) => Math.min(p, pageCount - 1));
  }, [pageCount]);

  const go = useCallback(
    (next: number) => setPage(((next % pageCount) + pageCount) % pageCount),
    [pageCount]
  );

  // Défilement automatique, suspendu au survol, au focus clavier et quand
  // l'utilisateur préfère les animations réduites.
  useEffect(() => {
    if (paused || pageCount <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setPage((p) => (p + 1) % pageCount), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [paused, pageCount]);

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
                {villaData.rating.toFixed(2).replace('.', ',')}
                <span className="text-2xl text-stone"> / 5</span>
              </p>
              <p className="mt-1 text-sm text-stone">
                <Stars /> · {villaData.reviewCount} avis
              </p>
            </div>
          </Reveal>
        </div>

        <Reveal index={2}>
          <div
            ref={containerRef}
            className="mt-14"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={() => setPaused(false)}
            role="region"
            aria-roledescription="carrousel"
            aria-label="Avis de nos voyageurs"
          >
            <div className="overflow-hidden">
              <div
                className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ transform: `translateX(-${page * 100}%)` }}
              >
                {reviews.map((review, i) => (
                  <figure
                    key={review.author + review.origin}
                    // Chaque carte occupe une fraction de la largeur visible :
                    // le conteneur défile ainsi par écrans entiers.
                    style={{ width: `${100 / perPage}%` }}
                    className="shrink-0 px-2"
                    aria-hidden={
                      i < page * perPage || i >= (page + 1) * perPage ? true : undefined
                    }
                  >
                    <div className="relative flex h-full flex-col rounded-ui bg-sand p-8">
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
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-terracotta text-sm font-medium text-cream">
                          {review.initials}
                        </span>
                        <span>
                          <span className="block text-sm font-medium text-ink">
                            {review.author}
                          </span>
                          <span className="block text-xs text-stone">
                            {review.origin}
                          </span>
                        </span>
                      </figcaption>
                    </div>
                  </figure>
                ))}
              </div>
            </div>

            {pageCount > 1 && (
              <div className="mt-8 flex items-center justify-center gap-5">
                <button
                  type="button"
                  onClick={() => go(page - 1)}
                  aria-label="Avis précédents"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 text-ink-mid transition-colors hover:border-ink hover:text-ink"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>

                <div className="flex gap-2">
                  {Array.from({ length: pageCount }, (_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => go(i)}
                      aria-label={`Aller aux avis ${i + 1} sur ${pageCount}`}
                      aria-current={i === page ? 'true' : undefined}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        i === page ? 'w-8 bg-terracotta' : 'w-1.5 bg-ink/20 hover:bg-ink/40'
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => go(page + 1)}
                  aria-label="Avis suivants"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 text-ink-mid transition-colors hover:border-ink hover:text-ink"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
