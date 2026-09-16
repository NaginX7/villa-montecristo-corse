import type { Amenity } from '@/lib/content';
import { Reveal } from './Reveal';
import { AmenityIcon } from './AmenityIcon';

/** Grille d'équipements, réutilisée par la section « Équipements » de
 *  l'accueil (liste complète) et par les pages commerciales (sous-ensemble
 *  pertinent pour leur angle). */
export function AmenityGrid({ items }: { items: Amenity[] }) {
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden border border-ink/10 bg-ink/10 lg:grid-cols-4">
      {items.map((a, i) => (
        <Reveal
          key={a.name}
          index={i % 4}
          className="group h-full bg-sand transition-colors duration-300 hover:bg-cream"
        >
          <div className="flex h-full flex-col p-6 sm:p-8">
            <span className="text-terracotta">
              <AmenityIcon name={a.icon} />
            </span>
            <h3 className="mt-5 font-serif text-2xl text-ink">{a.name}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-mid">{a.desc}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
