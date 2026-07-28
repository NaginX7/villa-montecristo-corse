'use client';

import { useEffect, useState } from 'react';
import { SECTION_LINKS } from '@/lib/home-nav';

const IDS = SECTION_LINKS.map((l) => l.href.slice(1));

/** Table des matières flottante de la page d'accueil (desktop uniquement).
 *
 *  Fixée au milieu à gauche de l'écran, elle remplace les ancres autrefois
 *  logées dans le header. La section en cours de lecture est mise en évidence
 *  via un IntersectionObserver (scroll-spy). La TOC n'apparaît qu'une fois le
 *  hero dépassé, pour ne pas chevaucher son titre. */
export function HomeToc() {
  const [active, setActive] = useState<string>(IDS[0]);
  const [visible, setVisible] = useState(false);
  // Ids des sections réellement présentes dans le DOM. `null` = « pas encore
  // mesuré » : on affiche alors toutes les entrées, pour que le premier rendu
  // client corresponde au SSR (aucune divergence d'hydratation). Après montage,
  // on filtre — une section masquée (ex. « articles » si < 3 articles) disparaît
  // ainsi de la TOC au lieu d'y laisser un lien mort.
  const [present, setPresent] = useState<Set<string> | null>(null);

  useEffect(() => {
    setPresent(new Set(IDS.filter((id) => document.getElementById(id))));
  }, []);

  const links = present
    ? SECTION_LINKS.filter((l) => present.has(l.href.slice(1)))
    : SECTION_LINKS;

  // Scroll-spy : une fine bande à ~35 % du haut du viewport désigne la section
  // « active » — celle qui la traverse.
  useEffect(() => {
    const sections = IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: '-35% 0px -60% 0px', threshold: 0 }
    );
    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Révélée une fois le hero dépassé (~60 % de la hauteur d'écran).
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="fixed left-3 top-1/2 z-40 hidden -translate-y-1/2 lg:block xl:left-6">
      <nav
        aria-label="Sommaire de la page"
        className={`rounded-ui border border-ink/10 bg-white/30 px-4 py-4 shadow-sm backdrop-blur-lg transition-all duration-500 ${
          visible
            ? 'translate-x-0 opacity-100'
            : 'pointer-events-none -translate-x-3 opacity-0'
        }`}
      >
        <ol className="space-y-0.5">
          {links.map((link) => {
            const isActive = active === link.href.slice(1);
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-current={isActive ? 'true' : undefined}
                  className={`group flex items-center gap-3 py-1.5 text-sm transition-colors ${
                    isActive ? 'text-terracotta' : 'text-ink-mid hover:text-ink'
                  }`}
                >
                  <span
                    className={`h-px shrink-0 transition-all duration-300 ${
                      isActive
                        ? 'w-6 bg-terracotta'
                        : 'w-3 bg-ink/30 group-hover:w-4 group-hover:bg-ink/50'
                    }`}
                    aria-hidden
                  />
                  {link.label}
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
