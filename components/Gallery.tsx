'use client';

import { useState } from 'react';
import Image from 'next/image';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';
import { villaData } from '@/lib/content';
import { Reveal } from './Reveal';

// Les 5 premières photos en grille asymétrique 12 colonnes (desktop) + mosaïque (mobile).
const FEATURED_CLASSES = [
  'col-span-2 md:col-span-5 md:row-span-1',
  'col-span-1 md:col-span-4 md:row-span-1',
  'col-span-1 row-span-2 md:col-span-3 md:row-span-2',
  'col-span-1 md:col-span-3 md:row-span-1',
  'col-span-1 md:col-span-6 md:row-span-1',
];

export function Gallery() {
  const [index, setIndex] = useState(-1);
  const photos = villaData.images.gallery;
  const featured = photos.slice(0, 5);
  const rest = photos.slice(5);

  return (
    <section id="gallery" className="bg-ink py-24 sm:py-32">
      <div className="mx-auto max-w-container px-5 sm:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Reveal>
              <p className="eyebrow text-gold">Galerie</p>
            </Reveal>
            <Reveal index={1}>
              <h2 className="mt-4 font-serif text-4xl text-cream sm:text-5xl">
                Chaque détail <em className="italic text-gold">respire la Corse</em>
              </h2>
            </Reveal>
          </div>
          <Reveal index={2}>
            <p className="max-w-xs text-sm text-cream/60">
              {photos.length} photos de la villa, du jardin et de la piscine. Cliquez
              pour les agrandir.
            </p>
          </Reveal>
        </div>

        {/* Grille asymétrique — 5 photos mises en avant */}
        <div className="mt-12 grid grid-cols-2 gap-3 [grid-auto-rows:150px] md:grid-cols-12 md:[grid-auto-rows:200px] lg:[grid-auto-rows:240px]">
          {featured.map((photo, i) => (
            <GalleryTile
              key={photo.src}
              photo={photo}
              className={FEATURED_CLASSES[i]}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>

        {/* Mosaïque — le reste des photos */}
        {rest.length > 0 && (
          <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {rest.map((photo, i) => (
              <GalleryTile
                key={photo.src}
                photo={photo}
                className="aspect-[4/3]"
                onClick={() => setIndex(i + 5)}
              />
            ))}
          </div>
        )}
      </div>

      <Lightbox
        open={index >= 0}
        close={() => setIndex(-1)}
        index={Math.max(0, index)}
        slides={photos.map((p) => ({ src: p.src, alt: p.alt }))}
        styles={{ container: { backgroundColor: 'rgba(26,26,24,0.96)' } }}
      />
    </section>
  );
}

function GalleryTile({
  photo,
  className,
  onClick,
}: {
  photo: { src: string; alt: string };
  className: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative overflow-hidden rounded-ui ${className}`}
      aria-label={`Agrandir : ${photo.alt}`}
    >
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes="(max-width: 768px) 50vw, 33vw"
        className="object-cover brightness-[0.92] transition-all duration-700 group-hover:scale-[1.04] group-hover:brightness-100"
      />
      <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-ink/80 to-transparent px-4 pb-3 pt-10 text-left text-xs text-cream/90 transition-transform duration-500 group-hover:translate-y-0">
        {photo.alt}
      </span>
    </button>
  );
}
