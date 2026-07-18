'use client';

import Image from 'next/image';
import { villaData } from '@/lib/content';
import { Reveal } from './Reveal';

export function Host() {
  return (
    <section id="hosts" className="bg-sand py-24 sm:py-32">
      <div className="mx-auto max-w-container px-5 sm:px-8">
        <div className="max-w-2xl">
          <Reveal>
            <p className="eyebrow text-terracotta">Qui vous accueille</p>
          </Reveal>
          <Reveal index={1}>
            <h2 className="mt-4 font-serif text-4xl text-ink sm:text-5xl">
              Une maison tenue <em className="italic text-terracotta">par des personnes</em>
            </h2>
          </Reveal>
          <Reveal index={2}>
            <p className="mt-6 leading-relaxed text-ink-mid">
              Pas de plateforme, pas de standard téléphonique : vous échangez
              directement avec les propriétaires, et vous êtes accueilli sur place par
              quelqu’un qui connaît la villa et la région.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
          {villaData.hosts.map((host, i) => (
            <Reveal key={host.name} index={i} className="h-full">
              <article className="flex h-full flex-col rounded-ui bg-cream p-8 sm:p-10">
                <div className="flex items-center gap-5">
                  {/* Portrait volontairement compact : la photo de Laurence est en
                      240×240, l'afficher plus grand la rendrait floue. */}
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full ring-1 ring-ink/10">
                    <Image
                      src={host.image.src}
                      alt={host.image.alt}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="font-serif text-2xl leading-tight text-ink">
                      {host.name}
                    </h3>
                    <p className="eyebrow mt-1.5 text-terracotta">{host.role}</p>
                  </div>
                </div>

                <p className="mt-6 leading-relaxed text-ink-mid">{host.text}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal index={2}>
          <p className="mt-10 text-sm text-stone">
            Une question avant de réserver ?{' '}
            <a
              href={`tel:${villaData.phoneHref}`}
              className="text-terracotta underline underline-offset-4 transition-colors hover:text-terracotta-dark"
            >
              {villaData.phone}
            </a>{' '}
            ·{' '}
            <a
              href={`mailto:${villaData.email}`}
              className="text-terracotta underline underline-offset-4 transition-colors hover:text-terracotta-dark"
            >
              {villaData.email}
            </a>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
