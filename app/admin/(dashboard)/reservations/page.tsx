import { isDatabaseConfigured } from '@/lib/db';
import { listBookings } from '@/lib/db/bookings';
import { BookingsTable } from '@/components/admin/BookingsTable';
import { ComingSoon } from '@/components/admin/ComingSoon';

export const dynamic = 'force-dynamic';

export default async function ReservationsPage() {
  if (!isDatabaseConfigured()) {
    return (
      <ComingSoon
        title="Réservations"
        intro="Toutes les demandes reçues via le site, et le suivi de chaque séjour."
        features={[
          'Retrouver chaque demande envoyée par le formulaire, sans dépendre de votre boîte mail',
          'Suivre le statut : demande reçue, confirmée, annulée',
          'Consulter les coordonnées du voyageur et son message',
        ]}
      />
    );
  }

  const bookings = await listBookings();
  const pending = bookings.filter((b) => b.status === 'pending').length;

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow text-terracotta">Backoffice</p>
        <h1 className="mt-3 font-serif text-4xl text-ink">Réservations</h1>
        <p className="mt-2 text-ink-mid">
          {bookings.length === 0
            ? 'Aucune demande pour le moment. Elles apparaîtront ici dès qu’un voyageur remplira le formulaire.'
            : `${bookings.length} demande${bookings.length > 1 ? 's' : ''} au total${
                pending > 0 ? ` · ${pending} en attente de réponse` : ''
              }.`}
        </p>
      </div>

      <BookingsTable bookings={bookings} />
    </div>
  );
}
