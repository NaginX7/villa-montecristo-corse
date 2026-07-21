'use client';

import { useRouter } from 'next/navigation';
import { MONTH_NAMES, formatEuro } from '@/lib/pricing';
import type { Stats } from '@/lib/db/stats';

function Tile({
  value,
  label,
  hint,
}: {
  value: string;
  label: string;
  hint?: string;
}) {
  return (
    <div className="rounded-ui bg-cream p-5">
      <p className="font-serif text-3xl text-ink">{value}</p>
      <p className="mt-1 text-sm text-ink-mid">{label}</p>
      {hint && <p className="mt-0.5 text-xs text-stone">{hint}</p>}
    </div>
  );
}

export function StatsView({ stats }: { stats: Stats }) {
  const router = useRouter();

  const openMonths = stats.byMonth.filter((m) => m.capacity > 0);
  // Échelle relative au meilleur mois : sans référence, des barres seraient
  // illisibles quand tous les montants sont proches.
  const maxRevenue = Math.max(1, ...openMonths.map((m) => m.revenue));
  const hasData = stats.confirmedCount > 0 || stats.requestsReceived > 0;

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-terracotta">Backoffice</p>
          <h1 className="mt-3 font-serif text-4xl text-ink">Statistiques</h1>
          <p className="mt-2 text-ink-mid">
            Remplissage et revenus de la location directe.
          </p>
        </div>

        <div>
          <label htmlFor="annee" className="field-label">
            Année
          </label>
          <select
            id="annee"
            value={stats.year}
            onChange={(e) => router.push(`/admin/statistiques?annee=${e.target.value}`)}
            className="field-input"
          >
            {stats.availableYears.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!hasData && (
        <p className="rounded-ui bg-sand px-5 py-4 text-sm text-ink-mid">
          Aucune réservation enregistrée pour {stats.year}. Les chiffres
          apparaîtront dès la première demande confirmée.
        </p>
      )}

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Tile
          value={`${stats.occupancyRate} %`}
          label="Taux d’occupation"
          hint="sur les mois d’ouverture"
        />
        <Tile
          value={formatEuro(stats.revenue)}
          label="Revenus confirmés"
          hint={`${stats.nightsBooked} nuits réservées`}
        />
        <Tile
          value={String(stats.confirmedCount)}
          label="Séjours confirmés"
          hint={
            stats.averageStay > 0 ? `${stats.averageStay} nuits en moyenne` : undefined
          }
        />
        <Tile
          value={formatEuro(stats.commissionSaved)}
          label="Commission évitée"
          hint="estimation à 15 %"
        />
      </section>

      <section className="rounded-ui bg-cream p-6 sm:p-8">
        <h2 className="font-serif text-2xl text-ink">Demandes reçues via le site</h2>
        <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div>
            <p className="font-serif text-3xl text-ink">{stats.requestsReceived}</p>
            <p className="mt-1 text-sm text-ink-mid">demandes</p>
          </div>
          <div>
            <p className="font-serif text-3xl text-maquis">{stats.requestsConfirmed}</p>
            <p className="mt-1 text-sm text-ink-mid">confirmées</p>
          </div>
          <div>
            <p className="font-serif text-3xl text-terracotta">
              {stats.requestsPending}
            </p>
            <p className="mt-1 text-sm text-ink-mid">en attente de réponse</p>
          </div>
        </div>
        {stats.requestsReceived > 0 && (
          <p className="mt-6 border-t border-ink/10 pt-4 text-sm text-ink-mid">
            Taux de conversion :{' '}
            <strong className="font-medium">{stats.conversionRate} %</strong> des
            demandes aboutissent à un séjour confirmé.
          </p>
        )}
      </section>

      <section className="rounded-ui bg-cream p-6 sm:p-8">
        <h2 className="font-serif text-2xl text-ink">Mois par mois</h2>
        <p className="mt-1 text-sm text-stone">
          Seuls les mois d’ouverture sont affichés. Un séjour à cheval sur deux mois
          est réparti nuit par nuit.
        </p>

        <div className="mt-6 space-y-3">
          {openMonths.map((m) => {
            const rate =
              m.capacity > 0 ? Math.round((m.nights / m.capacity) * 100) : 0;
            return (
              <div key={m.month} className="flex items-center gap-4">
                <span className="w-24 shrink-0 text-sm text-ink-mid">
                  {MONTH_NAMES[m.month]}
                </span>
                <div className="h-7 flex-1 overflow-hidden rounded-ui bg-sand">
                  <div
                    className="flex h-full items-center justify-end bg-terracotta px-2 transition-all"
                    style={{
                      width: `${Math.max(m.revenue > 0 ? 8 : 0, (m.revenue / maxRevenue) * 100)}%`,
                    }}
                  >
                    {m.revenue > 0 && (
                      <span className="whitespace-nowrap text-xs font-medium text-cream">
                        {formatEuro(m.revenue)}
                      </span>
                    )}
                  </div>
                </div>
                <span className="w-28 shrink-0 text-right text-xs text-stone">
                  {m.nights}/{m.capacity} nuits · {rate} %
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
