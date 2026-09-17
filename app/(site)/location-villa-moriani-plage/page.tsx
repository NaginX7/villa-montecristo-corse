import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { villaData } from '@/lib/content';
import { getPricingConfig } from '@/lib/db/settings';
import { listPublishedArticles } from '@/lib/db/articles';
import { priceFrom, formatEuro, MONTH_NAMES } from '@/lib/pricing';
import { pickRelatedArticles } from '@/lib/blog';
import { faqJsonLd, breadcrumbJsonLd, accommodationJsonLd } from '@/lib/seo';
import { PhotoGrid } from '@/components/PhotoGrid';
import { FaqAccordion } from '@/components/blog/FaqAccordion';
import { OpenBookingButton } from '@/components/OpenBookingButton';
import { RelatedOffers } from '@/components/commercial/RelatedOffers';
import { Footer } from '@/components/Footer';

const PATH = '/location-villa-moriani-plage';
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://villa-montecristo-corse.fr';

export const metadata: Metadata = {
  title: 'Location villa bord de mer Moriani – Monte-Cristo',
  description:
    'Location de vacances en bord de mer à Moriani-Plage, Costa Verde (Haute-Corse) : villa avec piscine chauffée, à 500 m à pied de la plage. Sans commission.',
  alternates: { canonical: PATH },
  openGraph: {
    title: 'Location villa en bord de mer à Moriani-Plage, Costa Verde',
    description:
      'À 500 m à pied de la plage de Moriani, sur la Costa Verde en Haute-Corse. Piscine chauffée, jardin clos. Réservation directe, sans commission.',
    url: `${siteUrl}${PATH}`,
    type: 'website',
    images: [
      {
        url: '/images/jardin-aire-de-jeux.jpg',
        width: 1200,
        height: 630,
        alt: 'Jardin de la Villa Monte-Cristo, à 500 m de la plage de Moriani',
      },
    ],
  },
};

export const dynamic = 'force-dynamic';

const GALLERY = [
  villaData.images.gallery.find((p) => p.src === '/images/piscine-villa-exterieur.jpg')!,
  villaData.images.gallery.find((p) => p.src === '/images/jardin-aire-de-jeux.jpg')!,
  {
    src: '/images/terrasse-pergola-repas.jpg',
    alt: 'Terrasse extérieure de la villa, à quelques minutes à pied de la plage de Moriani',
  },
  villaData.images.gallery.find((p) => p.src === '/images/salle-a-manger-jardin.jpg')!,
  {
    src: '/images/salon-sejour-lumineux.jpg',
    alt: 'Séjour lumineux de la villa proche de la Costa Verde',
  },
  {
    src: '/images/hotes-christophe-cindy.jpg',
    alt: 'Christophe et Cindy, propriétaires de la villa près de la plage de Moriani',
  },
];

const RASSURANCE = [
  { label: 'Plage à 500 m', sub: 'accessible à pied' },
  { label: 'Costa Verde', sub: 'Talasani, Haute-Corse' },
  { label: '11 voyageurs', sub: '4 chambres, plain-pied' },
  { label: 'Sans commission', sub: 'réservation en direct' },
];

const FAITS = [
  'Plage de Moriani à 500 m à pied',
  'Moriani-Plage (commerces) à 5 min',
  'Aéroport de Bastia-Poretta à 25 min',
  'Piscine privée chauffée sur place',
];

const CHAMBRES = [
  {
    title: 'Séjour et cuisine',
    text: 'Une grande pièce de vie lumineuse ouverte sur la terrasse, avec cuisine entièrement équipée : plaques à induction, four, lave-vaisselle, machine à expresso.',
  },
  {
    title: 'Trois chambres doubles',
    text: 'Chacune dotée d’un lit double. Climatisation dans toute la maison, linge de lit fourni pour tous les voyageurs.',
  },
  {
    title: 'Chambre enfants',
    text: 'Deux lits superposés et un lit simple, pensés pour les plus jeunes. Équipement bébé complet disponible sur demande : lit, chaise haute, baignoire.',
  },
  {
    title: 'Salles d’eau',
    text: 'Deux salles de bain, dont une avec douche à l’italienne, permettent à un groupe de onze personnes de s’organiser sans attente le matin.',
  },
];

const EQUIPEMENTS = [
  {
    title: 'Piscine & extérieur',
    text: 'Piscine chauffée, jardin clos de 10 ares, terrasse, transats, aire de jeux, barbecue.',
  },
  {
    title: 'Confort intérieur',
    text: '140 m² de plain-pied, 4 chambres, climatisation dans toute la maison, WiFi fibre 418 Mbit/s.',
  },
  {
    title: 'Familles & animaux',
    text: 'Lits superposés, équipement bébé complet, animaux bienvenus, parking gratuit clôturé.',
  },
];

const REVIEWS = villaData.reviews.filter((r) =>
  ['Françoise', 'Caroline', 'Maria Beata'].includes(r.author)
);

const FAQ = [
  {
    q: 'À quelle distance exacte se trouve la plage à pied ?',
    a: 'La plage de Moriani est à 500 m de la villa, accessible directement à pied par le chemin du hameau — sans avoir besoin de prendre la voiture.',
  },
  {
    q: 'Y a-t-il des commerces et restaurants à proximité ?',
    a: 'Oui, Moriani-Plage est à 5 minutes en voiture : vous y trouverez restaurants, bars, commerces et un marché animé en saison.',
  },
  {
    q: 'La villa est-elle un bon point de départ pour visiter la Haute-Corse ?',
    a: 'Oui. Située sur la Costa Verde, la villa se trouve sur l’axe nord-sud de l’île : Bastia et son vieux port sont à 40 minutes, Saint-Florent et le désert des Agriates à 1 heure.',
  },
  {
    q: 'Comment rejoindre la villa depuis l’aéroport de Bastia ?',
    a: 'L’aéroport de Bastia-Poretta est à 25 minutes en voiture de la villa, avec des vols depuis toute l’Europe.',
  },
  {
    q: 'Le quartier est-il calme ?',
    a: 'La villa est nichée au bout d’une impasse, dans un hameau calme de la Costa Verde, à l’écart des zones touristiques denses tout en restant à 500 m de la plage.',
  },
  {
    q: 'Faut-il une voiture pendant le séjour ?',
    a: 'La plage se rejoint à pied, mais une voiture reste utile pour Moriani-Plage, l’aéroport et les sites naturels de la région, qui se visitent surtout en voiture.',
  },
  {
    q: 'Quelle est la période d’ouverture de la villa ?',
    a: 'La villa se loue de mai à novembre. La piscine est chauffée de mai à septembre ; en novembre, la maison reste confortable grâce à la climatisation réversible.',
  },
  {
    q: 'Pourquoi réserver en direct plutôt que par une plateforme ?',
    a: 'En réservant en direct, vous ne payez aucune commission de plateforme ni frais de service — jusqu’à 20 % d’économie à séjour identique — et vous échangez directement avec les propriétaires.',
  },
];

export default async function MorianiPlagePage() {
  const [pricing, articles] = await Promise.all([
    getPricingConfig(),
    listPublishedArticles(),
  ]);
  const related = pickRelatedArticles(
    articles,
    ['plage', 'moriani', 'costa verde', 'bastia', 'cascade'],
    3
  );
  const openMonths = Object.keys(pricing.nightlyRates)
    .map(Number)
    .sort((a, b) => a - b);

  const jsonLd = accommodationJsonLd({
    siteUrl,
    path: PATH,
    name: 'Villa Monte-Cristo — À 500 m de la plage de Moriani',
    description: metadata.description as string,
    images: ['/images/jardin-aire-de-jeux.jpg', villaData.images.hero[0].src],
    amenities: EQUIPEMENTS.flatMap((e) => e.text.split(', ')),
    occupancy: villaData.maxGuests,
    priceFrom: priceFrom(pricing),
  });
  const breadcrumb = breadcrumbJsonLd(siteUrl, [
    { name: 'Accueil', path: '/' },
    { name: 'Villa près de la plage de Moriani', path: PATH },
  ]);
  const faq = faqJsonLd(FAQ);

  return (
    <main>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }}
      />

      {/* Hero */}
      <section className="bg-cream pb-16 pt-28 sm:pt-32">
        <div className="mx-auto grid max-w-container grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow text-terracotta">Talasani · Costa Verde</p>
            <h1 className="mt-4 font-serif text-4xl leading-[1.1] text-ink sm:text-5xl lg:text-6xl">
              Location en bord de mer à{' '}
              <em className="italic text-terracotta">Moriani-Plage</em>, Costa Verde
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-mid">
              Villa de plain-pied pour 11 voyageurs à Talasani, en Haute-Corse : à deux
              pas de la mer, avec la plage de Moriani à 500 mètres à pied, et la
              piscine privée chauffée de mai à septembre.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <OpenBookingButton className="btn-primary">
                Vérifier les disponibilités
              </OpenBookingButton>
              <a href="#galerie" className="btn-outline">
                Voir la villa en photos
              </a>
            </div>
            <p className="mt-5 text-sm text-stone">
              À partir de {formatEuro(priceFrom(pricing))} / nuit · Réponse sous 2 h ·
              Sans commission
            </p>
          </div>

          <div className="relative aspect-[4/3.4] overflow-hidden rounded-ui lg:aspect-[536/470]">
            <Image
              src="/images/jardin-aire-de-jeux.jpg"
              alt="Jardin de la Villa Monte-Cristo, à 500 m de la plage de Moriani"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Réassurance */}
      <section className="bg-maquis py-8">
        <div className="mx-auto grid max-w-container grid-cols-2 gap-8 px-5 sm:px-8 lg:grid-cols-4">
          {RASSURANCE.map((r) => (
            <div key={r.label}>
              <p className="font-serif text-lg text-cream sm:text-xl">{r.label}</p>
              <p className="mt-1 text-sm text-cream/60">{r.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* La Villa */}
      <section className="bg-cream py-20 sm:py-24">
        <div className="mx-auto max-w-container px-5 sm:px-8">
          <p className="eyebrow text-terracotta">La villa</p>
          <h2 className="mt-4 max-w-3xl font-serif text-3xl leading-tight text-ink sm:text-4xl">
            Une villa de 140 m² à deux pas de la plage, au cœur de la Costa Verde
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-x-14 gap-y-6 leading-[1.75] text-ink-mid md:grid-cols-2">
            <p>
              La Villa Monte-Cristo est une maison de vacances indépendante située à
              Talasani, en Haute-Corse, sur la côte orientale de l’île — la Costa
              Verde. Entièrement de plain-pied, elle déploie 140 m² habitables et
              quatre chambres pouvant accueillir jusqu’à onze voyageurs.
            </p>
            <p>
              La villa se trouve au bout d’une impasse, dans un hameau calme, à 500
              mètres seulement de la plage de Moriani. Cette position offre un
              compromis rare entre la tranquillité de l’arrière-pays et l’accès
              immédiat au littoral, sans les nuisances des zones touristiques denses.
            </p>
            <p>
              Le terrain, clos sur tout son pourtour, occupe dix ares et abrite une
              piscine privée chauffée, une large terrasse et une aire de jeux pour les
              enfants.
            </p>
            <p>
              Location en direct auprès des propriétaires, sans intermédiaire : vous
              échangez avec Laurence, qui vous accueille sur place et reste joignable
              durant tout votre séjour. Ni commission de plateforme, ni frais de
              service.
            </p>
          </div>
        </div>
      </section>

      {/* Plage & Costa Verde */}
      <section id="galerie" className="bg-sand py-20 sm:py-24">
        <div className="mx-auto grid max-w-container grid-cols-1 items-start gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
          <PhotoGrid photos={GALLERY} />

          <div>
            <p className="eyebrow text-terracotta">Un séjour en bord de mer</p>
            <h2 className="mt-4 font-serif text-3xl leading-tight text-ink sm:text-4xl">
              À 500 mètres de la plage de Moriani, en bord de mer
            </h2>
            <p className="mt-5 leading-[1.75] text-ink-mid">
              La plage de Moriani se rejoint à pied par le chemin du hameau, sans
              prendre la voiture. Moriani-Plage, à 5 minutes, réunit commerces,
              restaurants et un marché animé en saison — de quoi profiter du littoral
              sans renoncer au calme d’un hameau de la Costa Verde.
            </p>
            <p className="mt-4 leading-[1.75] text-ink-mid">
              La villa se trouve sur l’axe nord-sud de la Haute-Corse : Bastia et son
              vieux port sont à 40 minutes, Saint-Florent et le désert des Agriates à
              1 heure. De quoi rayonner sur toute l’île sans passer ses journées sur la
              route.
            </p>
            <ul className="mt-6 space-y-2.5">
              {FAITS.map((f) => (
                <li key={f} className="flex items-center gap-2.5 text-ink">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Espaces et couchages */}
      <section className="bg-cream py-20 sm:py-24">
        <div className="mx-auto max-w-container px-5 sm:px-8">
          <p className="eyebrow text-terracotta">Espaces et couchages</p>
          <h2 className="mt-4 max-w-3xl font-serif text-3xl leading-tight text-ink sm:text-4xl">
            Quatre chambres de plain-pied, sans un seul escalier
          </h2>
          <p className="mt-5 max-w-3xl leading-[1.75] text-ink-mid">
            L’absence totale d’escalier fait de cette maison un choix confortable pour
            les séjours avec de jeunes enfants, des personnes âgées ou à mobilité
            réduite. Les pièces de vie s’ouvrent de plain-pied sur la terrasse et le
            jardin.
          </p>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CHAMBRES.map((c) => (
              <div
                key={c.title}
                className="rounded-ui border border-ink/10 bg-sand p-6 sm:p-8"
              >
                <h3 className="font-serif text-2xl text-ink">{c.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-mid">{c.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Équipements */}
      <section className="bg-sand py-20 sm:py-24">
        <div className="mx-auto max-w-container px-5 sm:px-8">
          <p className="eyebrow text-terracotta">Équipements</p>
          <h2 className="mt-4 max-w-2xl font-serif text-3xl leading-tight text-ink sm:text-4xl">
            Tout est prévu pour un séjour sans logistique
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {EQUIPEMENTS.map((e) => (
              <div
                key={e.title}
                className="rounded-ui border border-ink/10 bg-cream p-6 sm:p-8"
              >
                <h3 className="font-serif text-2xl text-ink">{e.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-mid">{e.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Localisation */}
      <section className="bg-cream py-20 sm:py-24">
        <div className="mx-auto grid max-w-container grid-cols-1 items-center gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow text-terracotta">Localisation</p>
            <h2 className="mt-4 font-serif text-3xl leading-tight text-ink sm:text-4xl">
              Sur la Costa Verde, entre plage et arrière-pays
            </h2>
            <p className="mt-5 leading-[1.75] text-ink-mid">
              La villa est nichée au bout d’une impasse à Talasani, en Haute-Corse. La
              plage de Moriani se rejoint à pied par le chemin du hameau.
            </p>
            <ul className="mt-8 divide-y divide-ink/10 border-t border-ink/10">
              {villaData.distances.map((d) => (
                <li key={d.name} className="flex items-baseline justify-between gap-6 py-4">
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

          <div className="relative aspect-square overflow-hidden rounded-ui border border-ink/10 shadow-sm lg:aspect-[4/5]">
            <iframe
              title={`Carte de localisation de la ${villaData.name} à ${villaData.city}`}
              src={`https://maps.google.com/maps?cid=${villaData.googleCid}&z=11&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full grayscale-[0.2]"
            />
          </div>
        </div>
      </section>

      {/* Aux alentours */}
      {related.length > 0 && (
        <section className="bg-sand py-20 sm:py-24">
          <div className="mx-auto max-w-container px-5 sm:px-8">
            <p className="eyebrow text-terracotta">Aux alentours</p>
            <h2 className="mt-4 max-w-3xl font-serif text-3xl leading-tight text-ink sm:text-4xl">
              Pour préparer votre séjour sur la Costa Verde
            </h2>
            <p className="mt-5 max-w-3xl leading-[1.75] text-ink-mid">
              Séjourner sur la côte orientale, c’est pouvoir rayonner dans toute la
              Haute-Corse. Nos guides détaillés pour préparer votre séjour.
            </p>
            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
              {related.map((a) => (
                <Link
                  key={a.slug}
                  href={`/blog/${a.slug}`}
                  className="group rounded-ui border border-ink/10 bg-cream p-6 transition-colors hover:bg-cream/60 sm:p-8"
                >
                  <p className="eyebrow text-stone">{a.category}</p>
                  <p className="mt-2 font-serif text-2xl text-ink transition-colors group-hover:text-terracotta">
                    {a.title}
                  </p>
                  <p className="mt-3 text-sm font-medium text-terracotta">
                    Lire le guide →
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Avis voyageurs */}
      {REVIEWS.length > 0 && (
        <section className="bg-cream py-20 sm:py-24">
          <div className="mx-auto max-w-container px-5 sm:px-8">
            <p className="eyebrow text-terracotta">Avis voyageurs</p>
            <h2 className="mt-4 max-w-3xl font-serif text-3xl leading-tight text-ink sm:text-4xl">
              Ce que disent les voyageurs de l’emplacement
            </h2>
            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
              {REVIEWS.map((r) => (
                <figure
                  key={r.author}
                  className="relative flex h-full flex-col rounded-ui bg-sand p-8"
                >
                  <span
                    className="pointer-events-none absolute right-6 top-2 font-serif text-7xl leading-none text-terracotta/30"
                    aria-hidden
                  >
                    ”
                  </span>
                  <span className="text-terracotta" aria-hidden>
                    ★★★★★
                  </span>
                  <blockquote className="mt-4 flex-1 font-serif text-xl italic leading-relaxed text-ink-mid">
                    {r.text}
                  </blockquote>
                  <figcaption className="mt-6 flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-terracotta text-sm font-medium text-cream">
                      {r.initials}
                    </span>
                    <span>
                      <span className="block text-sm font-medium text-ink">
                        {r.author}
                      </span>
                      <span className="block text-xs text-stone">{r.origin}</span>
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Tarifs & CTA */}
      <section className="bg-sand py-20 sm:py-24">
        <div className="mx-auto max-w-container px-5 sm:px-8">
          <p className="eyebrow text-terracotta">Tarifs</p>
          <h2 className="mt-4 font-serif text-3xl leading-tight text-ink sm:text-4xl">
            Des tarifs dégressifs selon la saison
          </h2>

          <div className="mt-10 border-t border-ink/10">
            <div className="flex items-center gap-4 border-b border-ink/10 py-4 text-xs font-medium uppercase tracking-[0.14em] text-stone">
              <p className="flex-1">Période</p>
              <p className="w-32 text-right">Nuitée</p>
              <p className="w-40 text-right">{pricing.minNights} nuits (mini.)</p>
            </div>
            {openMonths.map((m) => (
              <div key={m} className="flex items-center gap-4 border-b border-ink/10 py-4">
                <p className="flex-1 text-ink">{MONTH_NAMES[m]}</p>
                <p className="w-32 text-right font-medium text-ink">
                  {formatEuro(pricing.nightlyRates[m])}
                </p>
                <p className="w-40 text-right font-medium text-terracotta">
                  {formatEuro(pricing.nightlyRates[m] * pricing.minNights)}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-stone">
            Le ménage de fin de séjour ({formatEuro(pricing.cleaningFee)}), les draps et
            le linge de maison sont inclus dans ces montants. Aucune commission ni
            frais de service ne s’ajoutent.
          </p>

          <div className="mt-14 flex flex-col items-start gap-8 rounded-ui bg-maquis p-8 text-cream sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div className="max-w-lg">
              <p className="eyebrow text-gold">Réservation en direct</p>
              <h3 className="mt-3 font-serif text-3xl">Le meilleur prix, garanti</h3>
              <p className="mt-3 leading-relaxed text-cream/75">
                En réservant directement auprès des propriétaires, vous ne payez ni
                commission de plateforme ni frais de service — jusqu’à 20 %
                d’économie à séjour identique.
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-start gap-4 sm:items-end">
              <p className="font-serif text-4xl">
                {formatEuro(priceFrom(pricing))}
                <span className="ml-2 text-base text-cream/60">/ nuit</span>
              </p>
              <OpenBookingButton className="btn-primary">
                Demander mes dates
              </OpenBookingButton>
              <p className="text-xs text-cream/55">Réponse sous 2 h · Sans engagement</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-cream py-20 sm:py-24">
        <div className="mx-auto max-w-container px-5 sm:px-8">
          <p className="eyebrow text-terracotta">Questions fréquentes</p>
          <h2 className="mt-4 font-serif text-3xl leading-tight text-ink sm:text-4xl">
            Ce que l’on nous demande le plus souvent
          </h2>
          <FaqAccordion items={FAQ} />
        </div>
      </section>

      <div className="mx-auto max-w-container px-5 sm:px-8">
        <RelatedOffers currentPath={PATH} />
      </div>

      <Footer />
    </main>
  );
}
