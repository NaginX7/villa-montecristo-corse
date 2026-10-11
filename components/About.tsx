'use client';

import Image from 'next/image';
import { villaData } from '@/lib/content';
import { Reveal } from './Reveal';

const stats = [
  { value: '140 m²', label: 'de plain-pied' },
  { value: '11', label: 'voyageurs · 4 chambres' },
  { value: '10 ares', label: 'de terrain clos' },
  { value: '4,81', label: '31 avis vérifiés' },
];

export function About() {
  return (
    <section id="about" className="bg-cream py-24 sm:py-32">
      <div className="mx-auto grid max-w-container grid-cols-1 items-center gap-16 px-5 sm:px-8 lg:grid-cols-2 lg:gap-24">
        {/* Texte */}
        <div>
          <Reveal>
            <p className="eyebrow text-terracotta">La Villa</p>
          </Reveal>
          <Reveal index={1}>
            <h2 className="mt-4 font-serif text-4xl leading-tight text-ink sm:text-5xl">
              Au calme d’un hameau,
              <br />
              <em className="italic text-terracotta">la plage à deux pas</em>
            </h2>
          </Reveal>
          <Reveal index={2}>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-mid">
              Nichée au bout d’une impasse dans un paisible hameau de la Costa Verde, la{' '}
              {villaData.name} est une maison de plain-pied entièrement climatisée,
              ouverte sur un jardin clos de 10 ares et sa piscine privée chauffée. La
              mer et la plage sont à 500 mètres, accessibles à pied.
            </p>
          </Reveal>
          <Reveal index={3}>
            <p className="mt-4 max-w-lg leading-relaxed text-ink-mid">
              Pensée pour les familles et les groupes d’amis, elle accueille jusqu’à{' '}
              {villaData.maxGuests} voyageurs dans {villaData.bedrooms} chambres dont une
              chambre dortoir pour les enfants. Idéalement située sur l’axe nord-sud de
              l’île, elle rayonne aussi bien vers Bastia, le Cap Corse et Saint-Florent
              que vers la Castagniccia ou le sud de l’île avec l’incontournable Bonifacio
              ou encore Porto-Vecchio et ses plages de carte postale.
            </p>
          </Reveal>

          <Reveal index={4}>
            <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-8">
              {stats.map((s) => (
                <div key={s.label} className="border-l-2 border-terracotta pl-4">
                  <dt className="font-serif text-4xl text-ink">{s.value}</dt>
                  <dd className="mt-1 text-sm tracking-wide text-stone">{s.label}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        {/* Images : principale + incrustée */}
        <Reveal index={2} className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-ui">
            <Image
              src={villaData.images.about.main.src}
              alt={villaData.images.about.main.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-8 -left-8 hidden aspect-square w-44 overflow-hidden rounded-ui border-4 border-cream shadow-xl sm:block lg:w-56">
            <Image
              src={villaData.images.about.inset.src}
              alt={villaData.images.about.inset.alt}
              fill
              sizes="14rem"
              className="object-cover"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
