import Image from 'next/image';
import { villaData } from '@/lib/content';
import { formatEuro } from '@/lib/pricing';
import { BookingBar } from './BookingBar';
import { HeroPhotos } from './HeroPhotos';

export function Hero({ priceFrom }: { priceFrom: number }) {
  const badges = [
    // Libellé local de la colonne gauche du hero : volontairement distinct de
    // villaData.location (Talasani), qui reste la commune de rattachement
    // utilisée pour les données structurées et les autres pages.
    'Figaretto, Haute-Corse',
    `${villaData.maxGuests} voyageurs · ${villaData.bedrooms} chambres`,
    'Plage à 500 m',
    `★ ${villaData.rating.toFixed(2).replace('.', ',')} (${villaData.reviewCount} avis)`,
    // Choix marketing assumé, indépendant du calendrier de tarifs réel
    // (lib/pricing.ts) qui ne couvre encore que mai-novembre : à ne
    // resynchroniser avec openSeasonLabel() que lorsque les mois d'hiver
    // seront réellement ouverts à la réservation.
    'Ouvert toute l’année',
  ];

  // Photo de fond (en overlay ténu) de la colonne gauche : figée, elle sert de
  // toile de fond au texte. La rotation ne concerne que la colonne droite.
  const overlayPhoto = villaData.images.hero[2];

  return (
    <section id="top" className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Colonne gauche — fond maquis + mer en overlay */}
      <div className="relative flex items-center overflow-hidden bg-maquis px-6 pb-16 pt-28 sm:px-12 lg:pt-24">
        <Image
          src={overlayPhoto.src}
          alt=""
          aria-hidden
          fill
          // Mesuré via PageSpeed Insights : cette image (qui couvre toute la
          // colonne gauche) est le véritable élément LCP, sur mobile comme sur
          // desktop — la grille de droite (HeroPhotos), fragmentée en 3
          // cellules, est toujours plus petite en surface rendue. `priority`
          // est donc requis ici ; sans lui, le chargement lazy ajoute ~1,7 s
          // de délai de découverte sur mobile (throttling réseau du test).
          priority
          quality={35}
          sizes="(max-width: 1024px) 100vw, min(50vw, 960px)"
          className="object-cover opacity-[0.18]"
        />
        <div className="absolute inset-0 bg-maquis/40" aria-hidden />

        <div className="relative z-10 max-w-xl">
          <p className="eyebrow text-gold">Haute-Corse · Figaretto · Costa Verde</p>

          <h1 className="mt-5 font-serif text-5xl leading-[1.05] text-cream sm:text-6xl lg:text-7xl">
            Votre villa en Corse, <em className="italic text-gold">piscine privée</em>{' '}
            et plage à pied
          </h1>

          <ul className="mt-8 flex flex-wrap gap-2.5">
            {badges.map((b) => (
              <li
                key={b}
                className="rounded-ui border border-cream/25 px-3.5 py-1.5 text-xs tracking-wide text-cream/90"
              >
                {b}
              </li>
            ))}
          </ul>

          <div className="mt-10">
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
          </div>
        </div>
      </div>

      {/* Colonne droite — 3 photos en rotation + barre de réservation */}
      <div className="flex flex-col gap-3 bg-sand p-3 sm:p-5 lg:pt-24">
        <HeroPhotos />
        <BookingBar />
      </div>
    </section>
  );
}
