import { Hero } from '@/components/Hero';
import { About } from '@/components/About';
import { Amenities } from '@/components/Amenities';
import { Gallery } from '@/components/Gallery';
import { DirectAdvantage } from '@/components/DirectAdvantage';
import { Host } from '@/components/Host';
import { Reviews } from '@/components/Reviews';
import { LocationMap } from '@/components/LocationMap';
import { HomeArticles } from '@/components/HomeArticles';
import { HomeFaq } from '@/components/HomeFaq';
import { HomeToc } from '@/components/HomeToc';
import { Footer } from '@/components/Footer';
import { StickyCtaButton } from '@/components/StickyCtaButton';
import { getPricingConfig } from '@/lib/db/settings';
import { openSeasonLabel, priceFrom } from '@/lib/pricing';
import { homeFaqJsonLd } from '@/lib/home-faq';

// Rendue à la demande, pour lire les tarifs en vigueur.
//
// Une version pré-rendue a été essayée (unstable_cache + revalidateTag +
// revalidatePath) : la modification d'un tarif ne se propageait pas, même après
// 96 secondes. Un prix affiché devant être exact, la lecture directe l'emporte
// sur l'économie d'une requête base. Le surcoût mesuré est d'une trentaine de
// millisecondes, le reste de la page étant du contenu figé.
// Déclaré explicitement : sans cela, Next tente un pré-rendu au build, que la
// lecture Neon en `no-store` fait échouer. Le résultat était correct — Next en
// déduisait le rendu dynamique — mais la trace d'erreur polluait les logs de
// build et aurait pu masquer une vraie panne de base de données.
export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const pricing = await getPricingConfig();

  return (
    <main>
      <HomeToc />
      <Hero priceFrom={priceFrom(pricing)} seasonLabel={openSeasonLabel(pricing)} />
      <About />
      <Amenities />
      <Gallery />
      <DirectAdvantage />
      <Host />
      <Reviews />
      <LocationMap />
      {/* Async : lit les articles publiés. Masquée si moins de 3. */}
      <HomeArticles />
      <HomeFaq />
      <Footer />
      {/* Bouton flottant « Réserver » réservé à la page d'accueil. Sur les
          articles, l'encart sticky remplit déjà ce rôle. */}
      <StickyCtaButton />

      {/* Données structurées FAQPage : rendues côté serveur, générées depuis la
          même source que l'affichage (le texte doit correspondre). */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeFaqJsonLd()) }}
      />
    </main>
  );
}
