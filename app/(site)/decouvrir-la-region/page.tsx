import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { villaData } from '@/lib/content';
import { listPublishedArticles } from '@/lib/db/articles';
import { getPricingConfig } from '@/lib/db/settings';
import { priceFrom, formatEuro } from '@/lib/pricing';
import { ArticleCard } from '@/components/blog/ArticleCard';
import { OpenBookingButton } from '@/components/OpenBookingButton';
import { Footer } from '@/components/Footer';

export const metadata: Metadata = {
  title:
    'Que faire autour de la villa · Costa Verde & Haute-Corse | Villa Monte-Cristo',
  description:
    'Plages, cascades, villages et randonnées autour de Talasani et Moriani-Plage : le guide de la Costa Verde et de la Haute-Corse, depuis la Villa Monte-Cristo.',
  alternates: { canonical: '/decouvrir-la-region' },
};

// Lit les articles publiés (grappe de contenu) : rendu à la demande.
export const dynamic = 'force-dynamic';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://villa-montecristo-corse.fr';

// Sections éditoriales de la région, organisées par distance depuis la villa.
const THEMES = [
  {
    eyebrow: 'À deux pas',
    title: 'La Costa Verde, au pied de la villa',
    text: 'La plage de Moriani — la plus longue de Corse — est à 500 m à pied par le chemin du hameau. À cinq minutes, Moriani-Plage réunit commerces, restaurants et un marché animé en saison. Tout autour, la Costa Verde déroule ses plages de sable, ses criques et ses rivières.',
  },
  {
    eyebrow: 'Nature & baignades',
    title: 'Cascades, vasques et randonnées',
    text: 'À quelques minutes, les cascades de l’Ucelluline et de Bucatoghju offrent des vasques naturelles où se baigner à l’ombre des châtaigniers. Plus haut, la Castagniccia et ses sentiers ombragés invitent à la marche, entre villages perchés et forêts.',
  },
  {
    eyebrow: 'Au nord · 40 min à 1 h',
    title: 'Bastia, le Cap Corse et les Agriates',
    text: 'Bastia et son vieux port sont à 40 minutes. Au-delà s’ouvrent le Cap Corse et ses villages marins, puis Saint-Florent — « le Saint-Tropez corse » — porte d’entrée du désert des Agriates et de ses plages sauvages du Lotu et de Saleccia.',
  },
  {
    eyebrow: 'Au sud & dans les terres',
    title: 'Porto-Vecchio, plages du Sud et Fiumorbo',
    text: 'Sur l’axe nord-sud de l’île, la villa met aussi à portée le Sud : Porto-Vecchio, Palombaggia et Santa Giulia. Côté montagne, le Fiumorbo et ses marmites de géant, autour de Ghisonaccia, promettent des baignades en eau vive spectaculaires.',
  },
];

export default async function RegionPage() {
  const [posts, pricing] = await Promise.all([
    listPublishedArticles(),
    getPricingConfig(),
  ]);

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: siteUrl },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Découvrir la région',
        item: `${siteUrl}/decouvrir-la-region`,
      },
    ],
  };

  // Liste structurée des guides : signale à Google la grappe de contenu.
  const itemListLd =
    posts.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Guides de la région — Villa Monte-Cristo',
          itemListElement: posts.map((p, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: `${siteUrl}/blog/${p.slug}`,
            name: p.title,
          })),
        }
      : null;

  return (
    <main>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      {itemListLd && (
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }}
        />
      )}

      {/* En-tête — grand fond immersif.
          Pour un fond VIDÉO « mer », remplacer le <Image> ci-dessous par :
            <video autoPlay loop muted playsInline poster="/images/…"
              className="absolute inset-0 -z-10 h-full w-full object-cover">
              <source src="/videos/mer.webm" type="video/webm" />
              <source src="/videos/mer.mp4" type="video/mp4" />
            </video>
          (clip court, muet, mp4/webm — surtout pas un GIF). */}
      <section className="relative isolate flex min-h-[60vh] items-end overflow-hidden">
        <Image
          src="/images/piscine-villa-exterieur.jpg"
          alt=""
          aria-hidden
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover"
        />
        {/* Voile dégradé : garde le texte clair lisible sur la photo. */}
        <div
          className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/85 via-ink/45 to-ink/45"
          aria-hidden
        />
        <div className="mx-auto w-full max-w-container px-5 pb-16 pt-40 sm:px-8 sm:pb-20 sm:pt-48">
          <p className="eyebrow text-gold">Découvrir la région</p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight text-cream sm:text-5xl lg:text-6xl">
            Que faire autour de la <em className="italic text-gold">villa</em>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-cream/85">
            À {villaData.location}, la Villa Monte-Cristo est idéalement placée sur
            l’axe nord-sud de la Corse. Plages, cascades, villages perchés et
            grands sites naturels : voici tout ce qui vous attend à quelques
            minutes — ou à une heure de route — de votre porte.
          </p>
        </div>
      </section>

      {/* Thèmes */}
      <section className="bg-cream pb-8">
        <div className="mx-auto grid max-w-container grid-cols-1 gap-x-12 gap-y-12 px-5 sm:px-8 md:grid-cols-2">
          {THEMES.map((t) => (
            <article key={t.title}>
              <p className="eyebrow text-terracotta">{t.eyebrow}</p>
              <h2 className="mt-3 font-serif text-2xl text-ink sm:text-3xl">
                {t.title}
              </h2>
              <p className="mt-4 leading-[1.75] text-ink-mid">{t.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Distances */}
      <section className="bg-sand py-20 sm:py-24">
        <div className="mx-auto max-w-container px-5 sm:px-8">
          <p className="eyebrow text-terracotta">À quelle distance ?</p>
          <h2 className="mt-3 font-serif text-3xl text-ink sm:text-4xl">
            Depuis la villa
          </h2>
          <ul className="mt-8 divide-y divide-ink/10 border-t border-ink/10">
            {villaData.distances.map((d) => (
              <li
                key={d.name}
                className="flex items-baseline justify-between gap-6 py-4"
              >
                <div>
                  <p className="text-base text-ink">{d.name}</p>
                  <p className="text-sm text-stone">{d.type}</p>
                </div>
                <p className="whitespace-nowrap font-serif text-lg text-terracotta">
                  {d.distance}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Grappe de guides */}
      {posts.length > 0 && (
        <section className="bg-cream py-20 sm:py-24">
          <div className="mx-auto max-w-container px-5 sm:px-8">
            <p className="eyebrow text-terracotta">Nos guides détaillés</p>
            <h2 className="mt-3 font-serif text-3xl text-ink sm:text-4xl">
              Pour aller plus loin
            </h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-ink-mid">
              Chaque lieu a son guide : accès, conseils, meilleures périodes et
              adresses testées par nos hôtes.
            </p>
            <div className="mt-12 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <ArticleCard key={post.slug} post={post} headingLevel={3} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Appel à réserver */}
      <section className="bg-maquis py-20 text-cream sm:py-24">
        <div className="mx-auto max-w-container px-5 text-center sm:px-8">
          <h2 className="font-serif text-3xl sm:text-4xl">
            Et si vous posiez vos valises ici ?
          </h2>
          <p className="mx-auto mt-4 max-w-xl leading-relaxed text-cream/80">
            Base idéale pour rayonner sur toute l’île, la Villa Monte-Cristo vous
            accueille avec piscine chauffée, jardin clos et la plage à 500 m — à
            partir de {formatEuro(priceFrom(pricing))} la nuit, en réservation
            directe.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <OpenBookingButton className="btn-primary">
              Vérifier les disponibilités
            </OpenBookingButton>
            <Link
              href="/blog"
              className="text-sm tracking-wide text-cream/80 underline underline-offset-4 transition-colors hover:text-cream"
            >
              Voir tous les articles
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
