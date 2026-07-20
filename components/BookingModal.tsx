'use client';

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { DayPicker, type DateRange } from 'react-day-picker';
import 'react-day-picker/dist/style.css';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useBooking } from './BookingContext';
import { villaData } from '@/lib/content';
import {
  calcPrice,
  formatEuro,
  isDateOpen,
  openSeasonLabel,
  DEFAULT_PRICING,
  type PricingConfig,
} from '@/lib/pricing';
import { blockedRanges } from '@/lib/availability';
import {
  reservationSchema,
  type ReservationInput,
} from '@/lib/reservation-schema';

type Status = 'idle' | 'loading' | 'success' | 'error';

function parseISO(s?: string): Date | undefined {
  if (!s) return undefined;
  const [y, m, d] = s.split('-').map(Number);
  if (!y || !m || !d) return undefined;
  return new Date(y, m - 1, d);
}

function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function BookingModal() {
  const { isOpen, prefill, closeBooking } = useBooking();
  const [mounted, setMounted] = useState(false);
  const [range, setRange] = useState<DateRange | undefined>();
  const [status, setStatus] = useState<Status>('idle');
  const [serverError, setServerError] = useState<string | null>(null);
  // Dates déjà réservées sur Airbnb / Abritel / Booking, récupérées à l'ouverture.
  const [platformBlocked, setPlatformBlocked] = useState<{ from: Date; to: Date }[]>([]);
  // Tarifs à jour, servis par l'API. Tant qu'ils n'ont pas été reçus, on
  // s'appuie sur les valeurs par défaut pour ne jamais afficher un prix vide.
  const [pricing, setPricing] = useState<PricingConfig>(DEFAULT_PRICING);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ReservationInput>({
    resolver: zodResolver(reservationSchema),
    defaultValues: {
      checkIn: '',
      checkOut: '',
      guests: 2,
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      message: '',
    },
  });

  useEffect(() => setMounted(true), []);

  // Initialise le calendrier et le formulaire à l'ouverture (dates pré-remplies).
  useEffect(() => {
    if (!isOpen) return;
    const from = parseISO(prefill.checkIn);
    const to = parseISO(prefill.checkOut);
    setRange(from ? { from, to } : undefined);
    setValue('checkIn', prefill.checkIn ?? '');
    setValue('checkOut', prefill.checkOut ?? '');
    setStatus('idle');
    setServerError(null);
  }, [isOpen, prefill, setValue]);

  // Récupère les dates déjà réservées sur les plateformes. Un échec n'est pas
  // bloquant : le calendrier reste utilisable, la demande sera validée à la main.
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    fetch('/api/availability')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('indisponible'))))
      .then(
        (data: {
          blocked?: { from: string; to: string }[];
          pricing?: PricingConfig;
        }) => {
          if (cancelled) return;
          if (data.blocked) {
            setPlatformBlocked(
              data.blocked
                .map((b) => ({ from: parseISO(b.from), to: parseISO(b.to) }))
                .filter((b): b is { from: Date; to: Date } => Boolean(b.from && b.to))
            );
          }
          if (data.pricing?.nightlyRates) setPricing(data.pricing);
        }
      )
      .catch(() => {
        /* silencieux : ne jamais empêcher une demande de réservation */
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  // Verrouille le scroll du body + fermeture à la touche Échap.
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeBooking();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, closeBooking]);

  const handleRange = (r: DateRange | undefined) => {
    setRange(r);
    setValue('checkIn', r?.from ? format(r.from, 'yyyy-MM-dd') : '', {
      shouldValidate: true,
    });
    setValue('checkOut', r?.to ? format(r.to, 'yyyy-MM-dd') : '', {
      shouldValidate: true,
    });
  };

  // Fermeture saisonnière (selon les tarifs à jour) + passé + plateformes.
  const allDisabled = useMemo(
    () => [
      { before: new Date(new Date().setHours(0, 0, 0, 0)) },
      (date: Date) => !isDateOpen(date, pricing),
      ...blockedRanges,
      ...platformBlocked,
    ],
    [platformBlocked, pricing]
  );

  const seasonLabel = openSeasonLabel(pricing);
  const price = calcPrice(range?.from ?? null, range?.to ?? null, pricing);
  const tooShort = price.nights > 0 && price.nights < pricing.minNights;

  const onSubmit = async (data: ReservationInput) => {
    setStatus('loading');
    setServerError(null);
    try {
      const res = await fetch('/api/reservation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? 'Une erreur est survenue.');
      }
      setStatus('success');
      setTimeout(() => {
        closeBooking();
        reset();
        setRange(undefined);
        setStatus('idle');
      }, 3000);
    } catch (err) {
      setStatus('error');
      setServerError(err instanceof Error ? err.message : 'Une erreur est survenue.');
    }
  };

  if (!mounted || !isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto p-4 sm:items-center"
      style={{ backgroundColor: 'rgba(26,26,24,0.75)' }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeBooking();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Réserver la villa"
    >
      <div className="my-auto w-full max-w-[560px] rounded-ui bg-cream shadow-2xl">
        {/* En-tête */}
        <div className="flex items-start justify-between gap-4 border-b border-ink/10 px-6 py-5">
          <div>
            <p className="eyebrow text-terracotta">Réservation directe</p>
            <h2 className="mt-1 font-serif text-2xl text-ink">{villaData.name}</h2>
          </div>
          <button
            type="button"
            onClick={closeBooking}
            aria-label="Fermer"
            className="flex h-9 w-9 items-center justify-center rounded-ui text-stone transition-colors hover:bg-sand hover:text-ink"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {status === 'success' ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-maquis text-cream">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3 className="mt-6 font-serif text-3xl text-ink">Demande envoyée !</h3>
            <p className="mt-3 text-ink-mid">Nous vous contactons sous 2 h.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-6">
            {/* Calendrier */}
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4">
              <p className="field-label mb-0">Vos dates de séjour</p>
              <p className="text-xs text-stone">
                Ouvert {seasonLabel} · {pricing.minNights} nuits minimum
              </p>
            </div>
            <div className="flex justify-center rounded-ui border border-ink/10 bg-white/60 py-2">
              <DayPicker
                mode="range"
                locale={fr}
                selected={range}
                onSelect={handleRange}
                disabled={allDisabled}
                numberOfMonths={1}
                weekStartsOn={1}
              />
            </div>
            {(errors.checkIn || errors.checkOut) && (
              <p className="mt-2 text-sm text-terracotta-dark">
                {errors.checkOut?.message ?? errors.checkIn?.message}
              </p>
            )}

            {/* Résumé / prix */}
            <div className="mt-5 rounded-ui bg-sand p-5">
              {tooShort ? (
                <p className="text-sm text-terracotta-dark">
                  Séjour trop court : {pricing.minNights} nuits minimum (
                  {price.nights} sélectionnée{price.nights > 1 ? 's' : ''}).
                </p>
              ) : price.closedNights > 0 ? (
                <p className="text-sm text-terracotta-dark">
                  La villa est fermée sur une partie de ces dates. Elle se loue{' '}
                  {seasonLabel}.
                </p>
              ) : price.nights > 0 ? (
                <>
                  <div className="space-y-1.5 text-sm text-ink-mid">
                    <Row
                      label={`${formatEuro(price.averagePerNight)} × ${price.nights} nuit${
                        price.nights > 1 ? 's' : ''
                      }`}
                      value={formatEuro(price.accommodation)}
                    />
                    <Row label="Ménage (inclus)" value={formatEuro(price.cleaningFee)} />
                  </div>
                  <div className="mt-3 flex items-baseline justify-between border-t border-ink/10 pt-3">
                    <span className="font-medium text-ink">Total</span>
                    <span className="font-serif text-2xl text-ink">
                      {formatEuro(price.total)}
                    </span>
                  </div>
                  <p className="mt-3 rounded-ui bg-maquis/10 px-3 py-2 text-sm font-medium text-maquis">
                    ✓ Vous économisez ~{formatEuro(price.savings)} vs AirBnb
                  </p>
                </>
              ) : (
                <p className="text-sm text-stone">
                  Sélectionnez vos dates (séjour minimum {pricing.minNights} nuits) pour voir le
                  prix total.
                </p>
              )}
            </div>

            {/* Champs cachés synchronisés avec le calendrier */}
            <input type="hidden" {...register('checkIn')} />
            <input type="hidden" {...register('checkOut')} />

            {/* Formulaire */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Voyageurs" error={errors.guests?.message} className="sm:col-span-2">
                <select className="field-input" {...register('guests')}>
                  {Array.from({ length: villaData.maxGuests }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n} voyageur{n > 1 ? 's' : ''}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Prénom" error={errors.firstName?.message}>
                <input className="field-input" autoComplete="given-name" {...register('firstName')} />
              </Field>
              <Field label="Nom" error={errors.lastName?.message}>
                <input className="field-input" autoComplete="family-name" {...register('lastName')} />
              </Field>
              <Field label="Email" error={errors.email?.message}>
                <input
                  type="email"
                  className="field-input"
                  autoComplete="email"
                  {...register('email')}
                />
              </Field>
              <Field label="Téléphone" error={errors.phone?.message}>
                <input
                  type="tel"
                  className="field-input"
                  autoComplete="tel"
                  {...register('phone')}
                />
              </Field>
              <Field label="Message (optionnel)" error={errors.message?.message} className="sm:col-span-2">
                <textarea
                  rows={3}
                  className="field-input resize-none"
                  placeholder="Nombre d’enfants, arrivée tardive, demandes particulières…"
                  {...register('message')}
                />
              </Field>
            </div>

            {status === 'error' && serverError && (
              <p className="mt-4 rounded-ui bg-terracotta/10 px-4 py-3 text-sm text-terracotta-dark">
                {serverError}
              </p>
            )}

            {/* react-day-picker v8 laisse sélectionner une plage qui enjambe des
                jours désactivés : on bloque donc l'envoi ici, et l'API revalide. */}
            <button
              type="submit"
              disabled={status === 'loading' || price.closedNights > 0 || tooShort}
              className="btn-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-70"
            >
              {status === 'loading' ? (
                <>
                  <Spinner /> Envoi en cours…
                </>
              ) : (
                'Envoyer ma demande'
              )}
            </button>
            <p className="mt-3 text-center text-xs text-stone">
              Réponse sous 2 h · Sans engagement · Vos données restent confidentielles.
            </p>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function Field({
  label,
  error,
  children,
  className = '',
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="field-label">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-terracotta-dark">{error}</p>}
    </div>
  );
}
