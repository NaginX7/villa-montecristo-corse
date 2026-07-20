'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { MONTH_NAMES, formatEuro } from '@/lib/pricing';
import type { PricingConfig } from '@/lib/pricing';

export function PricingForm({ initial }: { initial: PricingConfig }) {
  const router = useRouter();
  // Chaîne vide = mois fermé. On garde des chaînes pour laisser le champ vide
  // pendant la saisie sans le remplacer par un 0 intempestif.
  const [rates, setRates] = useState<string[]>(() =>
    Array.from({ length: 12 }, (_, m) =>
      initial.nightlyRates[m] != null ? String(initial.nightlyRates[m]) : ''
    )
  );
  const [cleaningFee, setCleaningFee] = useState(String(initial.cleaningFee));
  const [minNights, setMinNights] = useState(String(initial.minNights));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const openMonths = rates.filter((r) => r !== '' && Number(r) > 0);
  const lowest = openMonths.length
    ? Math.min(...openMonths.map(Number))
    : null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);

    const nightlyRates: Record<number, number> = {};
    rates.forEach((value, month) => {
      const n = Number(value);
      if (value !== '' && Number.isFinite(n) && n > 0) nightlyRates[month] = n;
    });

    if (Object.keys(nightlyRates).length === 0) {
      setMessage({ ok: false, text: 'Renseignez au moins un mois d’ouverture.' });
      setBusy(false);
      return;
    }

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nightlyRates,
          cleaningFee: Number(cleaningFee),
          minNights: Number(minNights),
        }),
      });
      if (!res.ok) {
        const b = await res.json().catch(() => ({}));
        throw new Error(b.error ?? 'Enregistrement impossible.');
      }
      setMessage({ ok: true, text: 'Tarifs enregistrés. Le site est à jour.' });
      router.refresh();
    } catch (err) {
      setMessage({
        ok: false,
        text: err instanceof Error ? err.message : 'Enregistrement impossible.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-8">
      <section className="rounded-ui bg-cream p-6 sm:p-8">
        <h2 className="font-serif text-2xl text-ink">Tarif par nuit</h2>
        <p className="mt-1 text-sm text-stone">
          Laissez un mois <strong className="font-medium">vide</strong> pour indiquer
          que la villa est fermée : ces dates seront alors impossibles à réserver.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {MONTH_NAMES.map((name, month) => {
            const closed = rates[month] === '';
            return (
              <div key={name}>
                <label htmlFor={`m${month}`} className="field-label">
                  {name}
                </label>
                <div className="relative">
                  <input
                    id={`m${month}`}
                    type="number"
                    min={0}
                    step={1}
                    inputMode="numeric"
                    placeholder="Fermé"
                    value={rates[month]}
                    onChange={(e) => {
                      const next = [...rates];
                      next[month] = e.target.value;
                      setRates(next);
                    }}
                    className={`field-input pr-8 ${closed ? 'text-stone' : ''}`}
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-stone">
                    €
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-5 text-sm text-ink-mid">
          {openMonths.length === 0 ? (
            <span className="text-terracotta-dark">
              Aucun mois ouvert : la villa serait impossible à réserver.
            </span>
          ) : (
            <>
              {openMonths.length} mois ouverts · le site affichera «&nbsp;à partir de{' '}
              <strong className="font-medium">{formatEuro(lowest ?? 0)}</strong>&nbsp;»
            </>
          )}
        </p>
      </section>

      <section className="rounded-ui bg-cream p-6 sm:p-8">
        <h2 className="font-serif text-2xl text-ink">Règles de séjour</h2>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cleaning" className="field-label">
              Forfait ménage (€)
            </label>
            <input
              id="cleaning"
              type="number"
              min={0}
              step={1}
              inputMode="numeric"
              required
              value={cleaningFee}
              onChange={(e) => setCleaningFee(e.target.value)}
              className="field-input"
            />
            <p className="mt-1.5 text-xs text-stone">Ajouté une fois par séjour.</p>
          </div>
          <div>
            <label htmlFor="minNights" className="field-label">
              Séjour minimum (nuits)
            </label>
            <input
              id="minNights"
              type="number"
              min={1}
              max={60}
              step={1}
              inputMode="numeric"
              required
              value={minNights}
              onChange={(e) => setMinNights(e.target.value)}
              className="field-input"
            />
            <p className="mt-1.5 text-xs text-stone">
              Une demande plus courte sera refusée par le formulaire.
            </p>
          </div>
        </div>
      </section>

      {message && (
        <p
          className={`rounded-ui px-4 py-3 text-sm ${
            message.ok
              ? 'bg-maquis/10 text-maquis'
              : 'bg-terracotta/10 text-terracotta-dark'
          }`}
        >
          {message.text}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="btn-primary disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? 'Enregistrement…' : 'Enregistrer les tarifs'}
      </button>
    </form>
  );
}
