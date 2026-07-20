'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { villaData } from '@/lib/content';
import { formatEuro } from '@/lib/pricing';
import { BookingBar } from './BookingBar';

const fade = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.15 + i * 0.1 },
  }),
};

export function Hero({
  priceFrom,
  seasonLabel,
}: {
  priceFrom: number;
  seasonLabel: string;
}) {
  const badges = [
    villaData.location,
    `${villaData.maxGuests} voyageurs · ${villaData.bedrooms} chambres`,
    'Plage à 500 m',
    `★ ${villaData.rating.toFixed(2).replace('.', ',')} (${villaData.reviewCount} avis)`,
    `Ouvert ${seasonLabel}`,
  ];

  const [photoMain, photoTop, photoBottom] = villaData.images.hero;

  return (
    <section id="top" className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Colonne gauche — fond maquis + mer en overlay */}
      <div className="relative flex items-center overflow-hidden bg-maquis px-6 pb-16 pt-28 sm:px-12 lg:pt-24">
        <Image
          src={photoBottom.src}
          alt=""
          aria-hidden
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover opacity-[0.18]"
        />
        <div className="absolute inset-0 bg-maquis/40" aria-hidden />

        <div className="relative z-10 max-w-xl">
          <motion.p
            custom={0}
            variants={fade}
            initial="hidden"
            animate="visible"
            className="eyebrow text-gold"
          >
            Haute-Corse · Talasani · Costa Verde
          </motion.p>

          <motion.h1
            custom={1}
            variants={fade}
            initial="hidden"
            animate="visible"
            className="mt-5 font-serif text-5xl leading-[1.05] text-cream sm:text-6xl lg:text-7xl"
          >
            Votre villa en Corse, <em className="italic text-gold">piscine privée</em>{' '}
            et plage à pied
          </motion.h1>

          <motion.ul
            custom={2}
            variants={fade}
            initial="hidden"
            animate="visible"
            className="mt-8 flex flex-wrap gap-2.5"
          >
            {badges.map((b) => (
              <li
                key={b}
                className="rounded-ui border border-cream/25 px-3.5 py-1.5 text-xs tracking-wide text-cream/90"
              >
                {b}
              </li>
            ))}
          </motion.ul>

          <motion.div
            custom={3}
            variants={fade}
            initial="hidden"
            animate="visible"
            className="mt-10"
          >
            <p className="text-cream/70">À partir de</p>
            <p className="font-serif text-5xl text-cream">
              {formatEuro(priceFrom)}
              <span className="ml-2 text-xl text-cream/70">/ nuit</span>
            </p>
            <p className="mt-3 text-sm font-medium tracking-wide text-maquis-light">
              <span className="text-[#9fd1b3]">
                Réservation directe · Zéro commission · Meilleur prix garanti
              </span>
            </p>
          </motion.div>
        </div>
      </div>

      {/* Colonne droite — grille de 3 photos + barre de réservation */}
      <div className="flex flex-col gap-3 bg-sand p-3 sm:p-5 lg:pt-24">
        <div className="grid flex-1 grid-cols-2 grid-rows-2 gap-3">
          <div className="group relative col-span-2 row-span-1 min-h-[200px] overflow-hidden rounded-ui">
            <Image
              src={photoMain.src}
              alt={photoMain.alt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
          </div>
          <div className="group relative min-h-[160px] overflow-hidden rounded-ui">
            <Image
              src={photoTop.src}
              alt={photoTop.alt}
              fill
              sizes="(max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
          </div>
          <div className="group relative min-h-[160px] overflow-hidden rounded-ui">
            <Image
              src={photoBottom.src}
              alt={photoBottom.alt}
              fill
              sizes="(max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
          </div>
        </div>

        <BookingBar />
      </div>
    </section>
  );
}
