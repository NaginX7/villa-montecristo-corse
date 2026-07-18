'use client';

import { useState } from 'react';
import { useBooking } from './BookingContext';

function todayISO(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

// Barre de réservation rapide : 2 dates + bouton qui ouvre la modale pré-remplie.
export function BookingBar({ className = '' }: { className?: string }) {
  const { openBooking } = useBooking();
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');

  const submit = () => {
    openBooking({
      checkIn: checkIn || undefined,
      checkOut: checkOut || undefined,
    });
  };

  return (
    <div
      className={`grid grid-cols-1 gap-3 rounded-ui border border-ink/10 bg-cream p-4 shadow-sm sm:grid-cols-[1fr_1fr_auto] sm:items-end ${className}`}
    >
      <div>
        <label htmlFor="bar-checkin" className="field-label">
          Arrivée
        </label>
        <input
          id="bar-checkin"
          type="date"
          min={todayISO()}
          value={checkIn}
          onChange={(e) => setCheckIn(e.target.value)}
          className="field-input"
        />
      </div>
      <div>
        <label htmlFor="bar-checkout" className="field-label">
          Départ
        </label>
        <input
          id="bar-checkout"
          type="date"
          min={checkIn || todayISO(1)}
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
          className="field-input"
        />
      </div>
      <button type="button" onClick={submit} className="btn-primary h-[50px] whitespace-nowrap">
        Réserver →
      </button>
    </div>
  );
}
