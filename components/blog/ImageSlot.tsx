import Image from 'next/image';

/** Emplacement d'image d'un article.
 *
 *  Tant que `src` est absent, on dessine un cadre neutre qui rappelle le
 *  format attendu et le texte alternatif prévu : la mise en page se juge donc
 *  avant d'avoir les photos définitives, sans dépendre d'un service externe. */
export function ImageSlot({
  src,
  alt,
  ratio = 'aspect-[16/9]',
  priority = false,
  sizes = '(max-width: 1024px) 100vw, 66vw',
  className = '',
}: {
  src: string | null;
  alt: string;
  ratio?: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
}) {
  if (src) {
    return (
      <div className={`relative overflow-hidden rounded-ui ${ratio} ${className}`}>
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center gap-3 overflow-hidden rounded-ui border border-dashed border-terracotta/35 bg-sand-dark/60 px-6 text-center ${ratio} ${className}`}
      role="img"
      aria-label={`Emplacement d’image : ${alt}`}
    >
      <svg
        width="34"
        height="34"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-terracotta/70"
        aria-hidden
      >
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <circle cx="8.5" cy="9.5" r="1.5" />
        <path d="m21 16-5-5L5 20" />
      </svg>
      <p className="max-w-md text-sm text-ink-mid">{alt}</p>
      <p className="eyebrow text-terracotta/70">Image à remplacer</p>
    </div>
  );
}
