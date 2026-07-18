import { Hero } from '@/components/Hero';
import { About } from '@/components/About';
import { Amenities } from '@/components/Amenities';
import { Gallery } from '@/components/Gallery';
import { DirectAdvantage } from '@/components/DirectAdvantage';
import { Reviews } from '@/components/Reviews';
import { LocationMap } from '@/components/LocationMap';
import { Footer } from '@/components/Footer';

// Page d'accueil — entièrement statique (SSG).
export default function HomePage() {
  return (
    <main>
      <Hero />
      <About />
      <Amenities />
      <Gallery />
      <DirectAdvantage />
      <Reviews />
      <LocationMap />
      <Footer />
    </main>
  );
}
