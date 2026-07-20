import { isDatabaseConfigured } from '@/lib/db';
import { getPricingConfig } from '@/lib/db/settings';
import { PricingForm } from '@/components/admin/PricingForm';
import { ComingSoon } from '@/components/admin/ComingSoon';

export const dynamic = 'force-dynamic';

export default async function TarifsPage() {
  if (!isDatabaseConfigured()) {
    return (
      <ComingSoon
        title="Tarifs & règles"
        intro="Modifier vos prix sans passer par le code, ni attendre un déploiement."
        features={[
          'Ajuster le tarif de chaque mois',
          'Modifier le forfait ménage et le séjour minimum',
          'Choisir les mois d’ouverture de la villa',
        ]}
      />
    );
  }

  const config = await getPricingConfig();

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow text-terracotta">Backoffice</p>
        <h1 className="mt-3 font-serif text-4xl text-ink">Tarifs & règles</h1>
        <p className="mt-2 max-w-2xl text-ink-mid">
          Vos modifications sont appliquées immédiatement sur le site : prix affiché,
          calcul des séjours et dates réservables.
        </p>
      </div>

      <PricingForm initial={config} />
    </div>
  );
}
