'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';
import { fr } from 'date-fns/locale';

type Range = { from: string; to: string };
type SourcedRange = Range & { origin: 'direct' | 'manual'; label: string };
type Block = { id: number; startDate: string; endDate: string; reason: string | null };

function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function formatFR(iso: string): string {
  return parseISO(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function todayISO(offset = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

const COLORS = {
  direct: '#c4714a',
  manual: '#3a3a36',
  platform: '#2a6b8a',
};

export function CalendarView({
  ranges,
  platformRanges,
  platformError,
  blocks,
  exportUrl,
}: {
  ranges: SourcedRange[];
  platformRanges: Range[];
  platformError: boolean;
  blocks: Block[];
  exportUrl: string | null;
}) {
  const router = useRouter();
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const modifiers = useMemo(() => {
    const toRange = (r: Range) => ({ from: parseISO(r.from), to: parseISO(r.to) });
    return {
      direct: ranges.filter((r) => r.origin === 'direct').map(toRange),
      manual: ranges.filter((r) => r.origin === 'manual').map(toRange),
      platform: platformRanges.map(toRange),
    };
  }, [ranges, platformRanges]);

  const addBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/blocked', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ startDate: start, endDate: end, reason }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? 'Enregistrement impossible.');
      }
      setStart('');
      setEnd('');
      setReason('');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Enregistrement impossible.');
    } finally {
      setBusy(false);
    }
  };

  const removeBlock = async (id: number) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/blocked', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error('Suppression impossible.');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Suppression impossible.');
    } finally {
      setBusy(false);
    }
  };

  const directCount = ranges.filter((r) => r.origin === 'direct').length;

  return (
    <div className="space-y-10">
      <div>
        <p className="eyebrow text-terracotta">Backoffice</p>
        <h1 className="mt-3 font-serif text-4xl text-ink">Calendrier</h1>
        <p className="mt-2 text-ink-mid">
          {directCount} réservation{directCount > 1 ? 's' : ''} en direct ·{' '}
          {platformRanges.length} période{platformRanges.length > 1 ? 's' : ''} venant
          des plateformes · {blocks.length} blocage{blocks.length > 1 ? 's' : ''} manuel
          {blocks.length > 1 ? 's' : ''}
        </p>
      </div>

      {(error || platformError) && (
        <p className="rounded-ui bg-terracotta/10 px-4 py-3 text-sm text-terracotta-dark">
          {error ??
            'Les calendriers des plateformes sont momentanément injoignables : cette vue peut être incomplète.'}
        </p>
      )}

      {/* Légende */}
      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {[
          { color: COLORS.direct, label: 'Réservé en direct' },
          { color: COLORS.platform, label: 'Airbnb / Abritel / Booking' },
          { color: COLORS.manual, label: 'Bloqué manuellement' },
        ].map((l) => (
          <span key={l.label} className="flex items-center gap-2 text-ink-mid">
            <span
              className="inline-block h-3 w-3 rounded-sm"
              style={{ backgroundColor: l.color }}
            />
            {l.label}
          </span>
        ))}
      </div>

      <div className="overflow-x-auto rounded-ui bg-cream p-4 sm:p-6">
        <DayPicker
          mode="default"
          locale={fr}
          numberOfMonths={3}
          weekStartsOn={1}
          fromMonth={new Date()}
          modifiers={modifiers}
          modifiersStyles={{
            direct: { backgroundColor: COLORS.direct, color: '#fdfaf7' },
            platform: { backgroundColor: COLORS.platform, color: '#fdfaf7' },
            manual: { backgroundColor: COLORS.manual, color: '#fdfaf7' },
          }}
        />
      </div>

      {/* Blocage manuel */}
      <section className="rounded-ui bg-cream p-6 sm:p-8">
        <h2 className="font-serif text-2xl text-ink">Bloquer des dates</h2>
        <p className="mt-1 text-sm text-stone">
          Travaux, séjour personnel, entretien… Ces dates deviennent indisponibles sur
          le site et sont transmises aux plateformes.
        </p>

        <form onSubmit={addBlock} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label htmlFor="start" className="field-label">
              Du
            </label>
            <input
              id="start"
              type="date"
              required
              min={todayISO()}
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="field-input"
            />
          </div>
          <div>
            <label htmlFor="end" className="field-label">
              Au (inclus)
            </label>
            <input
              id="end"
              type="date"
              required
              min={start || todayISO()}
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              className="field-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="reason" className="field-label">
              Motif (optionnel)
            </label>
            <div className="flex gap-3">
              <input
                id="reason"
                type="text"
                maxLength={200}
                placeholder="Travaux, séjour famille…"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="field-input"
              />
              <button
                type="submit"
                disabled={busy || !start || !end}
                className="btn-primary whitespace-nowrap px-6 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Bloquer
              </button>
            </div>
          </div>
        </form>

        {blocks.length > 0 && (
          <ul className="mt-8 divide-y divide-ink/10 border-t border-ink/10">
            {blocks.map((b) => (
              <li
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <span className="text-sm text-ink">
                  {formatFR(b.startDate)} → {formatFR(b.endDate)}
                  {b.reason && <span className="text-stone"> · {b.reason}</span>}
                </span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => removeBlock(b.id)}
                  className="rounded-ui border border-ink/15 px-3 py-1.5 text-xs uppercase tracking-[0.1em] text-ink-mid transition-colors hover:border-ink hover:text-ink disabled:opacity-50"
                >
                  Débloquer
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Export vers les plateformes */}
      <section className="rounded-ui bg-cream p-6 sm:p-8">
        <h2 className="font-serif text-2xl text-ink">
          Publier vers Airbnb, Abritel et Booking
        </h2>
        <p className="mt-1 text-sm text-stone">
          Collez ce lien dans « Synchroniser les calendriers » de chaque plateforme
          (étape 2). Vos réservations directes y bloqueront alors les dates.
        </p>

        {exportUrl ? (
          <>
            <div className="mt-5 flex flex-wrap gap-3">
              <input
                readOnly
                value={exportUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="field-input flex-1 font-mono text-xs"
              />
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(exportUrl);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="btn-primary whitespace-nowrap px-6"
              >
                {copied ? 'Copié ✓' : 'Copier'}
              </button>
            </div>
            <p className="mt-4 rounded-ui bg-sand px-4 py-3 text-sm text-ink-mid">
              Ce lien est <strong className="font-medium">secret</strong> : il donne
              accès à vos dates réservées. Ne le publiez nulle part.
              <br />
              Seules les réservations <strong className="font-medium">
                confirmées
              </strong>{' '}
              et les blocages manuels y figurent — une demande en attente, qui peut
              être refusée, ne ferme pas vos dates sur les plateformes.
            </p>
          </>
        ) : (
          <p className="mt-5 rounded-ui bg-terracotta/10 px-4 py-3 text-sm text-terracotta-dark">
            Export non configuré : la variable <code>ICAL_EXPORT_TOKEN</code> doit être
            définie pour générer un lien.
          </p>
        )}
      </section>
    </div>
  );
}
