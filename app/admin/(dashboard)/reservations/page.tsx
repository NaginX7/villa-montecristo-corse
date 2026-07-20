import { ComingSoon } from '@/components/admin/ComingSoon';

export const dynamic = 'force-dynamic';

export default function ReservationsPage() {
  return (
    <ComingSoon
      title="Réservations"
      intro="Toutes les demandes reçues via le site, et le suivi de chaque séjour."
      features={[
        'Retrouver chaque demande envoyée par le formulaire, sans dépendre de votre boîte mail',
        'Suivre le statut : demande reçue, confirmée, annulée, séjour terminé',
        'Saisir une réservation prise par téléphone pour qu’elle bloque le calendrier',
        'Consulter les coordonnées du voyageur et son message',
      ]}
    />
  );
}
