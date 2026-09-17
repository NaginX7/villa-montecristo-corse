import Link from 'next/link';

/** Encart d'appel à l'action, à insérer en milieu d'article pour orienter la
 *  lecture vers une autre page du site (article ou page commerciale), sans
 *  interrompre le propos par une bannière publicitaire. Titre, texte et lien
 *  sont fournis par l'appelant : le composant ne porte aucun contenu figé. */
export function ArticleCta({
  title,
  text,
  href,
  linkLabel,
}: {
  title: string;
  text: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <aside className="my-12 rounded-ui border border-ink/10 bg-sand p-6 sm:p-8">
      <p className="eyebrow text-terracotta">Bon à savoir</p>
      <h3 className="mt-2 font-serif text-2xl leading-snug text-ink">{title}</h3>
      <p className="mt-2 leading-relaxed text-ink-mid">{text}</p>
      <Link
        href={href}
        className="mt-4 inline-flex items-center gap-2 font-medium text-terracotta transition-colors hover:text-terracotta-dark"
      >
        {linkLabel} <span aria-hidden>→</span>
      </Link>
    </aside>
  );
}
