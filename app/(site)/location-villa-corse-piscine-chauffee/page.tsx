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

const PATH = '/location-villa-corse-piscine-chauffee';
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://villa-montecristo-corse.fr';

export const metadata: Metadata = {
  title: 'Location villa Corse, piscine chauffée – Monte-Cristo',
  description:
    "Location directe d'une villa avec piscine privée chauffée (mai-septembre) à Talasani, Haute-Corse : jardin clos de 10 ares, plage à 500 m. Sans commission.",
  alternates: { canonical: PATH },
  openGraph: {
    title: 'Location villa Corse avec piscine privée chauffée',
    description:
      'Piscine privée chauffée de mai à septembre, jardin clos de 10 ares, plage à 500 m à pied. Réservation directe, sans commission.',
    url: `${siteUrl}${PATH}`,
    type: 'website',
    images: [
      {
        url: villaData.images.hero[0].src,
        width: 1200,
        height: 630,
        alt: 'Piscine privée chauffée de la Villa Monte-Cristo en Corse',
      },
    ],
  },
};

export const dynamic = 'force-dynamic';

const GALLERY = [
  villaData.images.gallery.find((p) => p.src === '/images/piscine-villa-exterieur.jpg')!,
  {
    src: '/images/terrasse-pergola-repas.jpg',
    alt: 'Terrasse et coin repas ombragé au bord de la piscine chauffée, Villa Monte-Cristo',
  },
  villaData.images.gallery.find((p) => p.src === '/images/piscine-transats-jardin.jpg')!,
  villaData.images.gallery.find((p) => p.src === '/images/jardin-aire-de-jeux.jpg')!,
  {
    src: '/images/piscine-nuit-bougies.jpg',
    alt: 'Piscine chauffée illuminée aux bougies le soir, Villa Monte-Cristo en Corse',
  },
  {
    src: '/images/salon-sejour-lumineux.jpg',
    alt: 'Séjour ouvert sur le jardin et la piscine chauffée de la villa',
  },
];

const RASSURANCE = [
  { label: 'Piscine chauffée', sub: 'de mai à septembre' },
  { label: 'Plage à 500 m', sub: 'accessible à pied' },
  { label: '11 voyageurs', sub: '4 chambres, plain-pied' },
  { label: 'Sans commission', sub: 'réservation en direct' },
];

const FAITS = [
  'Chauffage de mai à septembre',
  'Jardin clos de 10 ares',
  'Terrasse, transats et coin repas',
  'Espace piscine clôturé',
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

const SAISONS = [
  {
    eyebrow: 'Printemps',
    title: 'Mai et juin',
    text: 'Le maquis est en fleurs, les sites naturels sont plus calmes et les températures douces. La piscine est déjà chauffée, les tarifs sont les plus doux de la saison.',
  },
  {
    eyebrow: 'Haute saison',
    title: 'Juillet et août',
    text: 'La pleine effervescence estivale, avec la plage à 500 m et les activités de la région. Ce sont les semaines qui partent le plus tôt : réservez à l’avance.',
  },
  {
    eyebrow: 'Arrière-saison',
    title: 'Septembre et octobre',
    text: 'La mer est encore chaude, les sites naturels retrouvent leur calme, la piscine reste chauffée. Une de nos périodes préférées pour découvrir la Corse.',
  },
  {
    eyebrow: 'Hors saison',
    title: 'Novembre',
    text: 'Idéal pour un séjour au calme ou en télétravail, avec la fibre très haut débit et la climatisation réversible de la maison.',
  },
];

const REVIEWS = villaData.reviews.filter((r) =>
  ['Aurélie', 'Clémence', 'Anne Lise'].includes(r.author)
);

const FAQ = [
  {
    q: 'La piscine est-elle chauffée pendant toute la saison ?',
    a: 'La piscine privée est chauffée de mai à septembre inclus. Plusieurs voyageurs s’y sont baignés dès la fin avril lors de séjours de début de saison.',
  },
  {
    q: 'Le jardin est-il entièrement clos ?',
    a: 'Oui, le jardin de 10 ares est clos sur tout son pourtour. C’est ce qui permet aux enfants comme aux animaux d’y évoluer librement pendant que vous profitez de la piscine.',
  },
  {
    q: 'Combien de personnes la villa peut-elle accueillir ?',
    a: 'Jusqu’à 11 voyageurs, dans 4 chambres : trois chambres avec un lit double chacune, et une chambre enfants avec deux lits superposés et un lit simple. Idéal pour un séjour entre plusieurs familles.',
  },
  {
    q: 'La maison convient-elle aux personnes à mobilité réduite ?',
    a: 'La villa est entièrement de plain-pied, sans la moindre marche entre les pièces, la terrasse et le jardin, ce qui la rend confortable pour les personnes à mobilité réduite ou les seniors. L’une des deux salles de bain dispose d’une douche à l’italienne, sans receveur à enjamber.',
  },
  {
    q: 'À quelle distance se trouve la plage ?',
    a: 'La plage de Moriani est à 500 m de la villa, accessible à pied par le chemin du hameau. Moriani-Plage, avec ses commerces et restaurants, est à 5 minutes en voiture.',
  },
  {
    q: 'Les animaux de compagnie sont-ils acceptés ?',
    a: 'Oui, les animaux sont les bienvenus. Le jardin étant entièrement clos, la villa se prête bien aux séjours avec un chien : merci simplement de nous le signaler à la réservation.',
  },
  {
    q: 'Quelle est la période d’ouverture de la villa ?',
    a: 'La villa se loue de mai à novembre. La piscine est chauffée de mai à septembre ; en novembre, la maison reste confortable grâce à la climatisation réversible et au chauffage.',
  },
  {
    q: 'Pourquoi réserver en direct plutôt que par une plateforme ?',
    a: 'En réservant en direct, vous ne payez aucune commission de plateforme ni frais de service — jusqu’à 20 % d’économie à séjour identique — et vous échangez directement avec les propriétaires, sans intermédiaire.',
  },
];

export default async function PiscineChaufeePage() {
  const [pricing, articles] = await Promise.all([
    getPricingConfig(),
    listPublishedArticles(),
  ]);
  const related = pickRelatedArticles(
    articles,
    ['piscine', 'baignade', 'cascade', 'plage', 'moriani'],
    3
  );
  const openMonths = Object.keys(pricing.nightlyRates)
    .map(Number)
    .sort((a, b) => a - b);

  const jsonLd = accommodationJsonLd({
    siteUrl,
    path: PATH,
    name: 'Villa Monte-Cristo — Piscine privée chauffée',
    description: metadata.description as string,
    images: [villaData.images.hero[0].src, '/images/piscine-nuit-bougies.jpg'],
    amenities: EQUIPEMENTS.flatMap((e) => e.text.split(', ')),
    occupancy: villaData.maxGuests,
    priceFrom: priceFrom(pricing),
  });
  const breadcrumb = breadcrumbJsonLd(siteUrl, [
    { name: 'Accueil', path: '/' },
    { name: 'Villa avec piscine chauffée', path: PATH },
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
            <p className="eyebrow text-terracotta">Talasani · Haute-Corse</p>
            <h1 className="mt-4 font-serif text-4xl leading-[1.1] text-ink sm:text-5xl lg:text-6xl">
              Location villa en Corse avec{' '}
              <em className="italic text-terracotta">piscine privée chauffée</em>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-mid">
              Villa de plain-pied pour 11 voyageurs, jardin clos de 10 ares et piscine
              chauffée de mai à septembre. La plage de Moriani est à 500 mètres,
              accessible à pied.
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
              src="/images/piscine-nuit-bougies.jpg"
              alt="Piscine chauffée de la Villa Monte-Cristo au coucher du soleil"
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
            Une villa de 140 m² avec piscine privée au cœur de la Costa Verde
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-x-14 gap-y-6 leading-[1.75] text-ink-mid md:grid-cols-2">
            <p>
              La Villa Monte-Cristo est une maison de vacances indépendante située à
              Talasani, en Haute-Corse, sur la côte orientale de l’île. Entièrement de
              plain-pied, elle déploie 140 m² habitables et quatre chambres pouvant
              accueillir jusqu’à onze voyageurs, ce qui en fait une location adaptée
              aussi bien aux familles nombreuses qu’aux groupes d’amis.
            </p>
            <p>
              La villa se trouve au bout d’une impasse, dans un hameau calme de la
              Costa Verde, à 500 mètres seulement de la plage de Moriani. Cette
              position offre un compromis entre la tranquillité de l’arrière-pays et
              l’accès immédiat au littoral.
            </p>
            <p>
              Le terrain, clos sur tout son pourtour, occupe dix ares et abrite la
              piscine privée chauffée, une large terrasse, un coin repas ombragé et une
              aire de jeux pour les enfants.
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

      {/* Piscine chauffée */}
      <section id="galerie" className="bg-sand py-20 sm:py-24">
        <div className="mx-auto grid max-w-container grid-cols-1 items-start gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
          <PhotoGrid photos={GALLERY} />

          <div>
            <p className="eyebrow text-terracotta">Le cœur de la villa</p>
            <h2 className="mt-4 font-serif text-3xl leading-tight text-ink sm:text-4xl">
              Une piscine privée chauffée de mai à septembre
            </h2>
            <p className="mt-5 leading-[1.75] text-ink-mid">
              La piscine est chauffée dès le mois de mai, ce qui prolonge la saison de
              baignade bien au-delà de l’été. Plusieurs de nos voyageurs en ont profité
              dès la fin avril. Elle occupe un jardin entièrement clos de 10 ares, avec
              terrasse, transats et coin repas à l’ombre.
            </p>
            <p className="mt-4 leading-[1.75] text-ink-mid">
              Le jardin étant fermé sur son pourtour, les enfants et les animaux
              peuvent y évoluer librement pendant que vous profitez du bassin. Autour,
              la terrasse accueille transats et table de repas : petits-déjeuners face
              au jardin, déjeuners à l’ombre et soirées après la plage.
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
              À 500 mètres de la plage, au calme d’un hameau corse
            </h2>
            <p className="mt-5 leading-[1.75] text-ink-mid">
              La villa est nichée au bout d’une impasse à Talasani, en Haute-Corse. La
              plage de Moriani se rejoint à pied par le chemin du hameau.
            </p>
            <ul className="mt-8 divide-y divide-ink/10 border-t border-ink/10">
              {villaData.distances.slice(0, 4).map((d) => (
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
              src={`https://maps.google.com/maps?cid=${villaData.googleCid}&z=12&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full grayscale-[0.2]"
            />
          </div>
        </div>
      </section>

      {/* Saisons */}
      <section className="bg-sand py-20 sm:py-24">
        <div className="mx-auto max-w-container px-5 sm:px-8">
          <p className="eyebrow text-terracotta">Saisons</p>
          <h2 className="mt-4 max-w-3xl font-serif text-3xl leading-tight text-ink sm:text-4xl">
            Une piscine chauffée qui allonge la saison de mai à novembre
          </h2>
          <p className="mt-5 max-w-3xl leading-[1.75] text-ink-mid">
            C’est le principal avantage d’une location avec piscine chauffée en Corse :
            la baignade ne dépend plus de la météo. Là où un bassin non chauffé n’est
            réellement agréable qu’en juillet et en août, le nôtre permet de nager dès
            le printemps et jusqu’au début de l’automne.
          </p>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SAISONS.map((s) => (
              <div key={s.title} className="rounded-ui bg-cream p-6 sm:p-8">
                <p className="eyebrow text-terracotta">{s.eyebrow}</p>
                <h3 className="mt-2 font-serif text-2xl text-ink">{s.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-mid">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Que faire autour */}
      {related.length > 0 && (
        <section className="bg-cream py-20 sm:py-24">
          <div className="mx-auto max-w-container px-5 sm:px-8">
            <p className="eyebrow text-terracotta">Aux alentours</p>
            <h2 className="mt-4 max-w-3xl font-serif text-3xl leading-tight text-ink sm:text-4xl">
              Pour préparer votre séjour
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
                  className="group rounded-ui border border-ink/10 bg-sand p-6 transition-colors hover:bg-sand-dark sm:p-8"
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
        <section className="bg-sand py-20 sm:py-24">
          <div className="mx-auto max-w-container px-5 sm:px-8">
            <p className="eyebrow text-terracotta">Avis voyageurs</p>
            <h2 className="mt-4 max-w-3xl font-serif text-3xl leading-tight text-ink sm:text-4xl">
              Ce que disent les voyageurs de la piscine chauffée
            </h2>
            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
              {REVIEWS.map((r) => (
                <figure
                  key={r.author}
                  className="relative flex h-full flex-col rounded-ui bg-cream p-8"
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
      <section className="bg-cream py-20 sm:py-24">
        <div className="mx-auto max-w-container px-5 sm:px-8">
          <p className="eyebrow text-terracotta">Tarifs</p>
          <h2 className="mt-4 font-serif text-3xl leading-tight text-ink sm:text-4xl">
            Des tarifs dégressifs selon la saison
          </h2>

          <div className="mt-10 border-t border-ink/10">
            <div className="flex items-center gap-4 border-b border-ink/10 py-4 text-xs font-medium uppercase tracking-[0.14em] text-stone">
              <p className="flex-1">Période</p>
              <p className="w-32 text-right">Nuitée</p>
              <p className="w-40 text-right">
                {pricing.minNights} nuits (mini.)
              </p>
            </div>
            {openMonths.map((m) => (
              <div
                key={m}
                className="flex items-center gap-4 border-b border-ink/10 py-4"
              >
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
      <section className="bg-sand py-20 sm:py-24">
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
