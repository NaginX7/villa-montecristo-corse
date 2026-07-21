'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { Booking, BookingStatus } from '@/lib/db/schema';
import { formatEuro } from '@/lib/pricing';

const STATUS_LABELS: Record<BookingStatus, { text: string; className: string }> = {
  pending: { text: 'En attente', className: 'bg-terracotta/15 text-terracotta-dark' },
  confirmed: { text: 'Confirmée', className: 'bg-maquis/15 text-maquis' },
  cancelled: { text: 'Refusée', className: 'bg-ink/10 text-stone' },
};

const SOURCE_LABELS: Record<string, string> = {
  direct: 'Site',
  manual: 'Manuelle',
  airbnb: 'Airbnb',
  abritel: 'Abritel',
  booking: 'Booking',
};

function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function BookingsTable({ bookings }: { bookings: Booking[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Suppression irréversible : on exige un second clic pour confirmer.
  const [confirmingDelete, setConfirmingDelete] = useState<number | null>(null);

  if (bookings.length === 0) return null;

  const remove = async (id: number) => {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch('/api/admin/bookings', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? 'Suppression impossible.');
      }
      setConfirmingDelete(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Suppression impossible.');
    } finally {
      setBusyId(null);
    }
  };

  const setStatus = async (id: number, status: BookingStatus) => {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch('/api/admin/bookings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? 'Mise à jour impossible.');
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Mise à jour impossible.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      {error && (
        <p className="rounded-ui bg-terracotta/10 px-4 py-3 text-sm text-terracotta-dark">
          {error}
        </p>
      )}

      <div className="space-y-4">
        {bookings.map((b) => {
          const badge = STATUS_LABELS[b.status as BookingStatus] ?? STATUS_LABELS.pending;
          const busy = busyId === b.id;

          return (
            <article
              key={b.id}
              id={`booking-${b.id}`}
              className="booking-card scroll-mt-28 rounded-ui bg-cream p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-serif text-xl text-ink">
                      {[b.firstName, b.lastName].filter(Boolean).join(' ') ||
                        'Sans nom'}
                    </h2>
                    <span
                      className={`rounded-ui px-2.5 py-1 text-[0.7rem] font-medium uppercase tracking-[0.1em] ${badge.className}`}
                    >
                      {badge.text}
                    </span>
                    <span className="text-xs uppercase tracking-[0.1em] text-stone">
                      {SOURCE_LABELS[b.source] ?? b.source}
                    </span>
                  </div>

                  <p className="mt-2 text-ink-mid">
                    Du <strong className="font-medium">{formatDate(b.checkIn)}</strong>{' '}
                    au <strong className="font-medium">{formatDate(b.checkOut)}</strong>
                    {b.nights ? ` · ${b.nights} nuits` : ''} · {b.guests} voyageur
                    {b.guests > 1 ? 's' : ''}
                  </p>

                  <p className="mt-1 text-sm text-stone">
                    {b.email && (
                      <a href={`mailto:${b.email}`} className="hover:text-terracotta">
                        {b.email}
                      </a>
                    )}
                    {b.email && b.phone && ' · '}
                    {b.phone && (
                      <a href={`tel:${b.phone}`} className="hover:text-terracotta">
                        {b.phone}
                      </a>
                    )}
                  </p>

                  {b.emailStatus && b.emailStatus !== 'sent' && (
                    <p className="mt-3 max-w-2xl rounded-ui bg-terracotta/10 px-4 py-3 text-sm text-terracotta-dark">
                      <strong className="font-medium">
                        ⚠ Emails non envoyés
                      </strong>{' '}
                      — cette demande n’a été signalée ni à vous ni au voyageur.
                      Contactez-le directement.
                      {b.emailError && (
                        <span className="mt-1 block text-xs opacity-80">
                          Motif : {b.emailError}
                        </span>
                      )}
                    </p>
                  )}

                  {b.message && (
                    <p className="mt-3 max-w-2xl whitespace-pre-wrap rounded-ui bg-sand px-4 py-3 text-sm text-ink-mid">
                      {b.message}
                    </p>
                  )}
                </div>

                <div className="text-right">
                  {b.totalPrice != null && (
                    <p className="font-serif text-2xl text-ink">
                      {formatEuro(b.totalPrice)}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-stone">
                    Reçue le{' '}
                    {new Date(b.createdAt).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-ink/10 pt-4">
                {b.status !== 'confirmed' && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setStatus(b.id, 'confirmed')}
                    className="rounded-ui bg-maquis px-4 py-2 text-xs uppercase tracking-[0.1em] text-cream transition-opacity hover:opacity-90 disabled:opacity-50"
                  >
                    Confirmer
                  </button>
                )}
                {b.status !== 'cancelled' && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setStatus(b.id, 'cancelled')}
                    className="rounded-ui border border-ink/15 px-4 py-2 text-xs uppercase tracking-[0.1em] text-ink-mid transition-colors hover:border-ink hover:text-ink disabled:opacity-50"
                  >
                    {b.status === 'confirmed' ? 'Annuler' : 'Refuser'}
                  </button>
                )}
                {b.status !== 'pending' && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setStatus(b.id, 'pending')}
                    className="rounded-ui border border-ink/15 px-4 py-2 text-xs uppercase tracking-[0.1em] text-ink-mid transition-colors hover:border-ink hover:text-ink disabled:opacity-50"
                  >
                    Remettre en attente
                  </button>
                )}

                {/* La suppression n'apparaît qu'une fois la demande refusée. */}
                {b.status === 'cancelled' &&
                  (confirmingDelete === b.id ? (
                    <span className="ml-auto flex flex-wrap items-center gap-2">
                      <span className="text-xs text-terracotta-dark">
                        Supprimer définitivement ?
                      </span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => remove(b.id)}
                        className="rounded-ui bg-terracotta-dark px-4 py-2 text-xs uppercase tracking-[0.1em] text-cream transition-opacity hover:opacity-90 disabled:opacity-50"
                      >
                        {busy ? 'Suppression…' : 'Oui, supprimer'}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setConfirmingDelete(null)}
                        className="rounded-ui border border-ink/15 px-4 py-2 text-xs uppercase tracking-[0.1em] text-ink-mid transition-colors hover:border-ink hover:text-ink disabled:opacity-50"
                      >
                        Non
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setConfirmingDelete(b.id)}
                      className="ml-auto rounded-ui border border-terracotta/40 px-4 py-2 text-xs uppercase tracking-[0.1em] text-terracotta-dark transition-colors hover:bg-terracotta/10 disabled:opacity-50"
                    >
                      Supprimer
                    </button>
                  ))}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
