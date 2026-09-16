'use client';

import Image from 'next/image';

/** Une vignette photo cliquable (zoom léger au survol, légende qui remonte).
 *  Partagée par la galerie de l'accueil (grille asymétrique) et `PhotoGrid`
 *  (grille uniforme des pages commerciales) : même geste, même habillage. */
export function PhotoTile({
  photo,
  className,
  sizes,
  onClick,
}: {
  photo: { src: string; alt: string };
  className: string;
  sizes: string;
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
        sizes={sizes}
        className="object-cover brightness-[0.92] transition-all duration-700 group-hover:scale-[1.04] group-hover:brightness-100"
      />
      <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-ink/80 to-transparent px-4 pb-3 pt-10 text-left text-xs text-cream/90 transition-transform duration-500 group-hover:translate-y-0">
        {photo.alt}
      </span>
    </button>
  );
}
