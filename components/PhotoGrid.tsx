'use client';

import { useState } from 'react';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';
import { PhotoTile } from './PhotoTile';

/** Grille photo uniforme (3 colonnes) pour les pages commerciales : moins de
 *  photos que la galerie de l'accueil, pas besoin de sa mise en page
 *  asymétrique — mais même vignette, même loupe au clic. */
export function PhotoGrid({ photos }: { photos: { src: string; alt: string }[] }) {
  const [index, setIndex] = useState(-1);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((photo, i) => (
          <PhotoTile
            key={photo.src + i}
            photo={photo}
            className="aspect-[4/3]"
            sizes="(max-width: 640px) 50vw, 33vw"
            onClick={() => setIndex(i)}
          />
        ))}
      </div>

      <Lightbox
        open={index >= 0}
        close={() => setIndex(-1)}
        index={Math.max(0, index)}
        slides={photos.map((p) => ({ src: p.src, alt: p.alt }))}
        styles={{ container: { backgroundColor: 'rgba(26,26,24,0.96)' } }}
      />
    </>
  );
}
