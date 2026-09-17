import Link from 'next/link';
import { villaData } from '@/lib/content';
import { ImageSlot } from './ImageSlot';

/** « Où dormir à proximité » : bloc court inséré en milieu d'article, qui
 *  relie le lieu décrit au séjour à la villa — photo, situation par rapport
 *  au sujet de l'article, et lien vers la page commerciale la plus
 *  pertinente. `description` est une phrase complète fournie par l'appelant :
 *  jamais une distance inventée quand elle n'est pas connue. */
export function NearbyStay({
  description,
  href,
  linkLabel,
}: {
  description: string;
  href: string;
  linkLabel: string;
}) {
  const photo = villaData.images.hero[0];

  return (
    <section className="my-12 overflow-hidden rounded-ui border border-ink/10 bg-cream sm:flex">
      <div className="sm:w-2/5">
        <ImageSlot
          src={photo.src}
          alt={photo.alt}
          ratio="aspect-[4/3]"
          sizes="(max-width: 640px) 100vw, 18rem"
          className="rounded-none"
        />
      </div>
      <div className="p-6 sm:w-3/5 sm:p-8">
        <p className="eyebrow text-terracotta">Où dormir à proximité</p>
        <h3 className="mt-2 font-serif text-2xl leading-snug text-ink">{villaData.name}</h3>
        <p className="mt-2 leading-relaxed text-ink-mid">{description}</p>
        <Link
          href={href}
          className="mt-4 inline-flex items-center gap-2 font-medium text-terracotta transition-colors hover:text-terracotta-dark"
        >
          {linkLabel} <span aria-hidden>→</span>
        </Link>
      </div>
    </section>
  );
}
