'use client';

import Link from 'next/link';
import { villaData } from '@/lib/content';
import { Reveal } from './Reveal';
import { AmenityGrid } from './AmenityGrid';
import { COMMERCIAL_PAGES } from '@/lib/commercial-pages';

const poolPage = COMMERCIAL_PAGES.find((p) => p.path.includes('piscine'));

export function Amenities() {
  return (
    <section id="amenities" className="bg-sand py-24 sm:py-32">
      <div className="mx-auto max-w-container px-5 sm:px-8">
        <div className="max-w-2xl">
          <Reveal>
            <p className="eyebrow text-terracotta">Équipements</p>
          </Reveal>
          <Reveal index={1}>
            <h2 className="mt-4 font-serif text-4xl text-ink sm:text-5xl">
              Tout le confort, <em className="italic text-terracotta">sans compromis</em>
            </h2>
          </Reveal>
        </div>

        <div className="mt-16">
          <AmenityGrid items={villaData.amenities} />
        </div>

        {poolPage && (
          <Reveal index={2}>
            <Link
              href={poolPage.path}
              className="mt-8 inline-flex items-center gap-2 text-sm font-medium tracking-wide text-terracotta transition-colors hover:text-terracotta-dark"
            >
              Tout savoir sur la piscine chauffée
              <span aria-hidden>→</span>
            </Link>
          </Reveal>
        )}
      </div>
    </section>
  );
}
