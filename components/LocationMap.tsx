'use client';

import Link from 'next/link';
import { villaData } from '@/lib/content';
import { Reveal } from './Reveal';

export function LocationMap() {
  // Carte centrée sur la fiche Google Business : le marqueur porte le nom de
  // la villa au lieu d'un point anonyme. `z=12` garde une vue large, qui situe
  // la villa dans sa région sans exposer la maison.
  const embedSrc = `https://maps.google.com/maps?cid=${villaData.googleCid}&z=12&output=embed`;

  return (
    <section id="location" className="bg-sand py-24 sm:py-32">
      <div className="mx-auto grid max-w-container grid-cols-1 items-center gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20">
        <div>
          <Reveal>
            <p className="eyebrow text-terracotta">Localisation</p>
          </Reveal>
          <Reveal index={1}>
            <h2 className="mt-4 font-serif text-4xl text-ink sm:text-5xl">
              Au cœur du <em className="italic text-terracotta">Sud sauvage</em>
            </h2>
          </Reveal>
          <Reveal index={2}>
            <p className="mt-6 max-w-md leading-relaxed text-ink-mid">
              {villaData.location}. Entre plages de rêve, vieille ville animée et
              criques secrètes — tout est à portée de main.
            </p>
          </Reveal>

          <ul className="mt-10 divide-y divide-ink/10 border-t border-ink/10">
            {villaData.distances.map((d, i) => (
              <Reveal key={d.name} index={i} as="li">
                <div className="flex items-baseline justify-between gap-6 py-4">
                  <div>
                    <p className="text-base text-ink">{d.name}</p>
                    <p className="text-sm text-stone">{d.type}</p>
                  </div>
                  <p className="whitespace-nowrap font-serif text-xl text-terracotta">
                    {d.distance}
                  </p>
                </div>
              </Reveal>
            ))}
          </ul>

          <Reveal index={2}>
            <Link
              href="/decouvrir-la-region"
              className="mt-8 inline-flex items-center gap-2 text-sm font-medium tracking-wide text-terracotta transition-colors hover:text-terracotta-dark"
            >
              Que faire autour de la villa
              <span aria-hidden>→</span>
            </Link>
          </Reveal>
        </div>

        <Reveal index={2}>
          <div className="relative aspect-square overflow-hidden rounded-ui border border-ink/10 shadow-sm lg:aspect-[4/5]">
            <iframe
              title={`Carte de localisation de la ${villaData.name} à ${villaData.city}`}
              src={embedSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full grayscale-[0.2]"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
