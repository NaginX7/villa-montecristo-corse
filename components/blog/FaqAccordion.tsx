'use client';

import { useState } from 'react';
import { renderRichText } from '@/lib/richtext';
import type { FaqItem } from '@/lib/blog';

/** Accordéon FAQ.
 *
 *  L'élément natif `<details>` s'ouvre instantanément : pour une animation
 *  fluide, on gère l'état ici et on anime la hauteur via `grid-template-rows`
 *  (0fr → 1fr). Cette technique n'exige aucune mesure JavaScript et reste
 *  fiable quel que soit le contenu.
 *
 *  La première question est ouverte par défaut ; chaque question s'ouvre et se
 *  ferme indépendamment. `prefers-reduced-motion` désactive la transition. */
export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]));

  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });

  return (
    <div className="mt-6 divide-y divide-ink/10 border-t border-ink/10">
      {items.map((item, i) => {
        const isOpen = open.has(i);
        return (
          <div key={i}>
            <h3>
              <button
                type="button"
                onClick={() => toggle(i)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 py-4 text-left font-medium text-ink transition-colors hover:text-terracotta lg:text-xl"
              >
                {item.q}
                <span
                  className={`shrink-0 text-xl text-terracotta transition-transform duration-300 ease-out motion-reduce:transition-none ${
                    isOpen ? 'rotate-45' : ''
                  }`}
                  aria-hidden
                >
                  +
                </span>
              </button>
            </h3>

            <div
              className="grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none"
              style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
            >
              {/* overflow-hidden est indispensable : il masque le contenu
                  pendant que la ligne de grille se replie à 0fr. */}
              <div className="overflow-hidden">
                {item.a.trim() && (
                  <p className="pb-4 leading-[1.75] text-ink-mid">
                    {renderRichText(item.a)}
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
