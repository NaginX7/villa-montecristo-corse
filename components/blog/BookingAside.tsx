'use client';

import { useBooking } from '@/components/BookingContext';
import { villaData } from '@/lib/content';
import { formatEuro } from '@/lib/pricing';
import { ImageSlot } from './ImageSlot';

/** Encart de réservation affiché à droite de l'article.
 *
 *  Il colle au défilement sur grand écran (`sticky`), et repasse simplement
 *  sous l'article en dessous de 1024 px, où une colonne latérale n'aurait pas
 *  la place d'exister.
 *
 *  `self-start` est indispensable : sans lui, l'aside — enfant direct de la
 *  grille — est étiré sur toute la hauteur de la ligne (`align-self: stretch`
 *  par défaut). Aussi haut que l'article, il n'aurait aucune marge pour coller
 *  et défilerait avec le contenu. Limité à sa hauteur propre, il peut suivre
 *  la lecture. */
export function BookingAside({ priceFrom }: { priceFrom: number }) {
  const { openBooking } = useBooking();

  return (
    <aside className="lg:sticky lg:top-28 lg:self-start">
      <div className="overflow-hidden rounded-ui bg-maquis text-cream">
        <ImageSlot
          src={villaData.images.hero[0].src}
          alt={villaData.images.hero[0].alt}
          // Hauteur réduite de 40 % par rapport à un 4/3 (0,75 → 0,45 de la
          // largeur) pour que l'encart tienne dans la hauteur de l'écran.
          ratio="aspect-[20/9]"
          sizes="(max-width: 1024px) 100vw, 24rem"
          className="rounded-none"
        />

        <div className="p-6">
          <h2 className="font-serif text-2xl leading-tight">
            Et si vous passiez vos vacances ici&nbsp;?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-cream/75">
            La {villaData.name} vous accueille à {villaData.location} : piscine privée
            chauffée, jardin clos et plage à 500 m. En réservant en direct, vous évitez
            les frais de service des plateformes.
          </p>

          <p className="mt-5 font-serif text-3xl">
            {formatEuro(priceFrom)}
            <span className="ml-2 text-base text-cream/70">/ nuit</span>
          </p>

          <button
            type="button"
            onClick={() => openBooking()}
            className="mt-5 inline-flex w-full items-center justify-center rounded-ui bg-terracotta px-6 py-3.5 text-sm font-medium uppercase tracking-[0.12em] text-cream transition-colors hover:bg-terracotta-dark"
          >
            Vérifier les disponibilités
          </button>

          <p className="mt-3 text-center text-xs text-cream/55">
            Réponse sous 2 h · Sans engagement
          </p>
        </div>
      </div>
    </aside>
  );
}
