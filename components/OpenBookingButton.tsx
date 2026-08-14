'use client';

import { useBooking } from './BookingContext';

/** Bouton qui ouvre la modale de réservation. Permet à une page rendue côté
 *  serveur (ex. la page pilier) de déclencher la réservation sans devenir
 *  elle-même un composant client. */
export function OpenBookingButton({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { openBooking } = useBooking();
  return (
    <button type="button" onClick={() => openBooking()} className={className}>
      {children}
    </button>
  );
}
