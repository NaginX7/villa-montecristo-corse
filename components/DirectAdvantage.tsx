'use client';

import { Reveal } from './Reveal';
import { useBooking } from './BookingContext';

const cards = [
  {
    num: '01',
    title: 'Meilleur prix garanti',
    text: 'Pas de commission de plateforme, pas de frais de service. Vous économisez jusqu’à 20 % par rapport à AirBnb ou Booking, à séjour identique.',
  },
  {
    num: '02',
    title: 'Contact direct avec le propriétaire',
    text: 'Une question, une demande particulière ? Vous échangez directement avec nous, sans intermédiaire ni réponse automatique.',
  },
  {
    num: '03',
    title: 'Avantages exclusifs',
    text: 'Priorité sur les meilleures semaines, flexibilité sur les horaires, conciergerie et petites attentions réservées à nos hôtes en direct.',
  },
];

export function DirectAdvantage() {
  const { openBooking } = useBooking();

  return (
    <section className="bg-maquis py-24 text-cream sm:py-32">
      <div className="mx-auto max-w-container px-5 sm:px-8">
        <div className="max-w-2xl">
          <Reveal>
            <p className="eyebrow text-gold">Réserver en direct</p>
          </Reveal>
          <Reveal index={1}>
            <h2 className="mt-4 font-serif text-4xl sm:text-5xl">
              Pourquoi passer <em className="italic text-gold">sans intermédiaire</em>
            </h2>
          </Reveal>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-px overflow-hidden rounded-ui bg-cream/10 md:grid-cols-3">
          {cards.map((card, i) => (
            <Reveal key={card.num} index={i} className="relative overflow-hidden bg-maquis p-8 sm:p-10">
              <span
                className="pointer-events-none absolute -right-2 -top-6 font-serif text-[9rem] leading-none text-cream/[0.15]"
                aria-hidden
              >
                {card.num}
              </span>
              <div className="relative">
                <h3 className="font-serif text-2xl text-cream">{card.title}</h3>
                <p className="mt-4 leading-relaxed text-cream/75">{card.text}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal index={3}>
          <div className="mt-14 flex justify-center">
            <button
              type="button"
              onClick={() => openBooking()}
              className="inline-flex items-center justify-center gap-2 rounded-ui bg-gold px-8 py-4 text-sm font-medium uppercase tracking-[0.12em] text-ink transition-colors duration-300 hover:bg-cream"
            >
              Vérifier les disponibilités →
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
