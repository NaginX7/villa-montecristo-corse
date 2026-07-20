import { ComingSoon } from '@/components/admin/ComingSoon';

export const dynamic = 'force-dynamic';

export default function CalendrierPage() {
  return (
    <ComingSoon
      title="Calendrier"
      intro="Une vue consolidée de toutes vos disponibilités, quelle que soit leur origine."
      features={[
        'Voir en un coup d’œil les nuits réservées en direct, sur Airbnb, Abritel et Booking',
        'Bloquer des dates à la main (travaux, séjour personnel, indisponibilité)',
        'Publier votre propre calendrier .ics pour que les plateformes bloquent vos réservations directes',
        'Repérer les périodes creuses à remplir en priorité',
      ]}
    />
  );
}
