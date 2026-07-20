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

// Page régénérée au plus toutes les 60 secondes.
// Un prix affiché doit être exact : on ne peut pas dépendre uniquement de
// revalidatePath, dont l'effet s'est révélé non garanti selon l'environnement.
// Cette durée courte garantit la convergence, pour une seule requête base par
// minute au maximum.
export const revalidate = 60;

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
