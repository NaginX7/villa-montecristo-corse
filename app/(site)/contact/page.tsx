import type { Metadata } from 'next';
import { villaData } from '@/lib/content';
import { ContactForm } from '@/components/ContactForm';
import { Footer } from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Contact | Villa Monte-Cristo',
  description:
    'Une question sur la Villa Monte-Cristo à Talasani (Haute-Corse) ? Écrivez-nous ou appelez-nous : vous échangez en direct avec les propriétaires, réponse en général sous quelques heures.',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return (
    <main>
      <section className="bg-cream pb-24 pt-28 sm:pt-32">
        <div className="mx-auto max-w-container px-5 sm:px-8">
          <p className="eyebrow text-terracotta">Contact</p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight text-ink sm:text-5xl lg:text-6xl">
            Parlons de votre <em className="italic text-terracotta">séjour</em>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-mid">
            Pas de standard ni de plateforme : votre message arrive directement
            chez les propriétaires de la {villaData.name}. Disponibilités, arrivée,
            équipement bébé, séjour avec animal — posez toutes vos questions.
          </p>

          <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
            {/* Coordonnées */}
            <div>
              <h2 className="font-serif text-2xl text-ink">Nous joindre</h2>
              <dl className="mt-6 space-y-6">
                <div>
                  <dt className="field-label">Téléphone</dt>
                  <dd className="mt-1">
                    <a
                      href={`tel:${villaData.phoneHref}`}
                      className="text-lg text-ink transition-colors hover:text-terracotta"
                    >
                      {villaData.phone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="field-label">Email</dt>
                  <dd className="mt-1">
                    <a
                      href={`mailto:${villaData.email}`}
                      className="text-lg text-ink transition-colors hover:text-terracotta"
                    >
                      {villaData.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="field-label">Localisation</dt>
                  <dd className="mt-1 text-lg text-ink">
                    {villaData.location}
                    <br />
                    <a
                      href={villaData.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-terracotta underline underline-offset-4 transition-colors hover:text-terracotta-dark"
                    >
                      Voir sur Google Maps
                    </a>
                  </dd>
                </div>
              </dl>

              <p className="mt-8 rounded-ui bg-sand px-5 py-4 text-sm leading-relaxed text-ink-mid">
                Vous échangez en direct avec {villaData.hostName} et{' '}
                {villaData.coHostName}. Réponse en général sous quelques heures —
                et sans commission de plateforme sur votre réservation.
              </p>
            </div>

            {/* Formulaire */}
            <div className="rounded-ui border border-ink/10 bg-white/60 p-6 shadow-sm sm:p-8">
              <h2 className="font-serif text-2xl text-ink">Écrivez-nous</h2>
              <ContactForm
                intro={
                  <p className="mt-2 text-sm leading-relaxed text-ink-mid">
                    Remplissez ce formulaire, nous revenons vers vous rapidement.
                  </p>
                }
              />
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
