'use client';

import { useState } from 'react';
import Link from 'next/link';
import { HOME_FAQ } from '@/lib/home-faq';
import { Reveal } from './Reveal';
import { ContactModal } from './ContactModal';

/** FAQ de la page d'accueil.
 *
 *  Même accordéon que le blog : l'état est géré ici et la hauteur est animée via
 *  `grid-template-rows` (0fr → 1fr), sans mesure JavaScript. Chaque question
 *  s'ouvre indépendamment ; toutes fermées au chargement.
 *
 *  Le contenu et le schéma FAQPage partagent la même source (lib/home-faq),
 *  pour que le texte structuré corresponde exactement à ce qui est visible. */
export function HomeFaq() {
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  const [contactOpen, setContactOpen] = useState(false);

  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });

  return (
    <section id="faq" className="bg-cream py-24 sm:py-32">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <Reveal>
          <p className="eyebrow text-terracotta">Questions fréquentes</p>
        </Reveal>
        <Reveal index={1}>
          <h2 className="mt-4 font-serif text-4xl text-ink sm:text-5xl">
            Tout ce qu’il faut savoir{' '}
            <em className="italic text-terracotta">avant de réserver</em>
          </h2>
        </Reveal>
        <Reveal index={2}>
          <p className="mt-6 max-w-2xl leading-relaxed text-ink-mid">
            Les réponses aux questions que nos voyageurs nous posent le plus
            souvent. Une interrogation qui n’est pas ici ? Écrivez-nous, nous
            répondons en général en quelques heures.
          </p>
        </Reveal>

        <Reveal index={2}>
          <div className="mt-10 divide-y divide-ink/10 border-t border-ink/10">
            {HOME_FAQ.map((item, i) => {
              const isOpen = open.has(i);
              return (
                <div key={i}>
                  <h3>
                    <button
                      type="button"
                      onClick={() => toggle(i)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left font-medium text-ink transition-colors hover:text-terracotta lg:text-xl"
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
                    {/* overflow-hidden masque le contenu pendant que la ligne
                        de grille se replie à 0fr. */}
                    <div className="overflow-hidden">
                      <p className="pb-5 leading-[1.75] text-ink-mid">
                        {item.blogLink ? renderWithBlogLink(item.a) : item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>

        <Reveal index={2}>
          <div className="mt-12 flex flex-wrap items-center justify-between gap-6 rounded-ui border border-ink/10 bg-sand p-8 sm:p-10">
            <div>
              <p className="font-serif text-xl text-ink">
                Une autre question avant de réserver ?
              </p>
              <p className="mt-1.5 text-sm text-stone">
                Nous répondons personnellement, en général sous quelques heures.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="btn-primary whitespace-nowrap"
            >
              Nous contacter
            </button>
          </div>
        </Reveal>
      </div>

      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </section>
  );
}

/** Transforme le mot « notre blog » de la dernière réponse en lien interne,
 *  sans dupliquer le texte : la chaîne reste identique au schéma FAQPage. */
function renderWithBlogLink(text: string) {
  const label = 'notre blog';
  const at = text.indexOf(label);
  if (at === -1) return text;
  return (
    <>
      {text.slice(0, at)}
      <Link
        href="/blog"
        className="text-terracotta underline underline-offset-2 transition-colors hover:text-terracotta-dark"
      >
        {label}
      </Link>
      {text.slice(at + label.length)}
    </>
  );
}
