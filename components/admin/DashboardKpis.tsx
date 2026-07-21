'use client';

import { useState } from 'react';
import { formatEuro } from '@/lib/pricing';

export type KpiSet = {
  revenue: number;
  /** null quand la villa est fermée sur la période : un « 0 % » laisserait
   *  croire à un échec commercial alors qu'il n'y a rien à louer. */
  occupancyRate: number | null;
  bookings: number;
  nights: number;
  /** Vrai si des montants proviennent des plateformes, donc estimés. */
  hasEstimates: boolean;
};

type Period = 'mois' | 'annee';

export function DashboardKpis({
  month,
  year,
  monthLabel,
  yearLabel,
}: {
  month: KpiSet;
  year: KpiSet;
  monthLabel: string;
  yearLabel: string;
}) {
  const [period, setPeriod] = useState<Period>('mois');
  const data = period === 'mois' ? month : year;
  const label = period === 'mois' ? monthLabel : yearLabel;

  const tiles = [
    {
      value: `${data.hasEstimates ? '~' : ''}${formatEuro(data.revenue)}`,
      label: 'Revenus',
      hint: data.hasEstimates ? 'plateformes estimées' : 'encaissé en direct',
    },
    {
      value: data.occupancyRate === null ? 'Fermé' : `${data.occupancyRate} %`,
      label: 'Taux d’occupation',
      hint:
        data.occupancyRate === null
          ? 'villa fermée sur la période'
          : `${data.nights} nuit${data.nights > 1 ? 's' : ''} occupée${
              data.nights > 1 ? 's' : ''
            }`,
    },
    {
      value: String(data.bookings),
      label: `Réservation${data.bookings > 1 ? 's' : ''}`,
      hint: 'tous canaux confondus',
    },
  ];

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-stone">{label}</p>

        <div
          className="inline-flex rounded-ui border border-ink/10 bg-cream p-0.5"
          role="group"
          aria-label="Période des indicateurs"
        >
          {(
            [
              ['mois', 'Ce mois'],
              ['annee', 'Cette année'],
            ] as const
          ).map(([key, text]) => (
            <button
              key={key}
              type="button"
              onClick={() => setPeriod(key)}
              aria-pressed={period === key}
              className={`rounded-ui px-4 py-1.5 text-xs uppercase tracking-[0.1em] transition-colors ${
                period === key
                  ? 'bg-terracotta text-cream'
                  : 'text-stone hover:text-ink'
              }`}
            >
              {text}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-ui bg-cream p-6">
            <p className="font-serif text-4xl text-ink">{t.value}</p>
            <p className="mt-1.5 text-sm text-ink-mid">{t.label}</p>
            <p className="mt-0.5 text-xs text-stone">{t.hint}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
