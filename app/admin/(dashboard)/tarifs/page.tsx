import { ComingSoon } from '@/components/admin/ComingSoon';

export const dynamic = 'force-dynamic';

export default function TarifsPage() {
  return (
    <ComingSoon
      title="Tarifs & règles"
      intro="Modifier vos prix sans passer par le code, ni attendre un déploiement."
      features={[
        'Ajuster le tarif de chaque mois, ou définir des périodes sur mesure',
        'Modifier le forfait ménage et le séjour minimum',
        'Choisir les mois d’ouverture de la villa',
        'Appliquer un tarif spécifique à une semaine précise (vacances scolaires, ponts)',
      ]}
    />
  );
}
