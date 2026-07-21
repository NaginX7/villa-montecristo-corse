import { Hero } from '@/components/Hero';
import { About } from '@/components/About';
import { Amenities } from '@/components/Amenities';
import { Gallery } from '@/components/Gallery';
import { DirectAdvantage } from '@/components/DirectAdvantage';
import { Host } from '@/components/Host';
import { Reviews } from '@/components/Reviews';
import { LocationMap } from '@/components/LocationMap';
import { Footer } from '@/components/Footer';
import { getPricingConfig } from '@/lib/db/settings';
import { openSeasonLabel, priceFrom } from '@/lib/pricing';

// Rendue à la demande, pour lire les tarifs en vigueur.
//
// Une version pré-rendue a été essayée (unstable_cache + revalidateTag +
// revalidatePath) : la modification d'un tarif ne se propageait pas, même après
// 96 secondes. Un prix affiché devant être exact, la lecture directe l'emporte
// sur l'économie d'une requête base. Le surcoût mesuré est d'une trentaine de
// millisecondes, le reste de la page étant du contenu figé.
export default async function HomePage() {
  const pricing = await getPricingConfig();

  return (
    <main>
      <Hero priceFrom={priceFrom(pricing)} seasonLabel={openSeasonLabel(pricing)} />
      <About />
      <Amenities />
      <Gallery />
      <DirectAdvantage />
      <Host />
      <Reviews />
      <LocationMap />
      <Footer />
    </main>
  );
}
