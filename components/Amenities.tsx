'use client';

import { villaData } from '@/lib/content';
import { Reveal } from './Reveal';
import { AmenityIcon } from './AmenityIcon';

export function Amenities() {
  return (
    <section id="amenities" className="bg-sand py-24 sm:py-32">
      <div className="mx-auto max-w-container px-5 sm:px-8">
        <div className="max-w-2xl">
          <Reveal>
            <p className="eyebrow text-terracotta">Équipements</p>
          </Reveal>
          <Reveal index={1}>
            <h2 className="mt-4 font-serif text-4xl text-ink sm:text-5xl">
              Tout le confort, <em className="italic text-terracotta">rien en moins</em>
            </h2>
          </Reveal>
        </div>

        <div className="mt-16 grid grid-cols-2 gap-px overflow-hidden border border-ink/10 bg-ink/10 lg:grid-cols-4">
          {villaData.amenities.map((a, i) => (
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
      </div>
    </section>
  );
}
