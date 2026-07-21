import { isDatabaseConfigured } from '@/lib/db';
import { getStats } from '@/lib/db/stats';
import { getPricingConfig } from '@/lib/db/settings';
import { StatsView } from '@/components/admin/StatsView';
import { ComingSoon } from '@/components/admin/ComingSoon';

export const dynamic = 'force-dynamic';

export default async function StatistiquesPage({
  searchParams,
}: {
  searchParams: { annee?: string };
}) {
  if (!isDatabaseConfigured()) {
    return (
      <ComingSoon
        title="Statistiques"
        intro="Suivre le remplissage de la villa et les revenus de la location directe."
        features={[
          'Taux d’occupation sur la saison',
          'Revenus par mois',
          'Part des demandes converties en réservation',
          'Commission économisée face aux plateformes',
        ]}
      />
    );
  }

  const parsed = Number(searchParams.annee);
  const year =
    Number.isInteger(parsed) && parsed > 2000 && parsed < 2100
      ? parsed
      : new Date().getFullYear();

  const pricing = await getPricingConfig();
  const stats = await getStats(year, pricing);

  return <StatsView stats={stats} />;
}
