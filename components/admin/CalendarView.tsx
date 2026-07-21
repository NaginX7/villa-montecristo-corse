'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { DayPicker, type DayContentProps } from 'react-day-picker';
import 'react-day-picker/dist/style.css';
import { fr } from 'date-fns/locale';

export type CalendarStay = {
  id: string;
  from: string; // AAAA-MM-JJ, première nuit
  to: string; // AAAA-MM-JJ, dernière nuit (incluse)
  channel: 'direct' | 'airbnb' | 'abritel' | 'booking' | 'manual';
  label: string;
  href: string | null;
};

type Block = { id: number; startDate: string; endDate: string; reason: string | null };

const CHANNEL_LABELS: Record<CalendarStay['channel'], string> = {
  direct: 'Réservation directe',
  airbnb: 'Airbnb',
  abritel: 'Abritel',
  booking: 'Booking.com',
  manual: 'Bloqué manuellement',
};

// Deux nuances par canal : deux séjours voisins alternent, ce qui rend
// visible la coupure entre eux même lorsqu'ils se touchent.
const CHANNEL_COLORS: Record<CalendarStay['channel'], [string, string]> = {
  direct: ['#c4714a', '#a85a38'],
  airbnb: ['#2a6b8a', '#1f5068'],
  abritel: ['#3d5a4a', '#2c4436'],
  booking: ['#8a857a', '#6f6a60'],
  manual: ['#3a3a36', '#57574f'],
};

function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function toISO(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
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
  return toISO(d);
}

type DayInfo = {
  stay: CalendarStay;
  color: string;
  isStart: boolean;
  isEnd: boolean;
  nights: number;
};

export function CalendarView({
  stays,
  platformError,
  blocks,
  exportUrl,
}: {
  stays: CalendarStay[];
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
  const [hovered, setHovered] = useState<DayInfo | null>(null);

  // Table jour -> séjour : elle porte toute l'intelligence de la vue
  // (couleur, extrémités, infobulle, destination au clic).
  const dayMap = useMemo(() => {
    const map = new Map<string, DayInfo>();
    const perChannelIndex: Record<string, number> = {};

    // Tri par date : l'alternance de nuance suit l'ordre du calendrier.
    const sorted = [...stays].sort((a, b) => a.from.localeCompare(b.from));

    for (const stay of sorted) {
      const idx = (perChannelIndex[stay.channel] ?? 0) + 1;
      perChannelIndex[stay.channel] = idx;
      const palette = CHANNEL_COLORS[stay.channel];
      const color = palette[idx % 2];

      const from = parseISO(stay.from);
      const to = parseISO(stay.to);
      const nights =
        Math.round((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24)) + 1;

      const cursor = new Date(from);
      for (let i = 0; i < nights; i++) {
        map.set(toISO(cursor), {
          stay,
          color,
          isStart: i === 0,
          isEnd: i === nights - 1,
          nights,
        });
        cursor.setDate(cursor.getDate() + 1);
      }
    }
    return map;
  }, [stays]);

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

  const counts = stays.reduce(
    (acc, s) => {
      if (s.channel === 'direct') acc.direct++;
      else if (s.channel === 'manual') acc.manual++;
      else acc.platform++;
      return acc;
    },
    { direct: 0, platform: 0, manual: 0 }
  );

  const DayCell = (props: DayContentProps) => {
    const iso = toISO(props.date);
    const info = dayMap.get(iso);
    const day = props.date.getDate();

    if (!info) return <span className="text-ink-mid">{day}</span>;

    const tooltip = `${info.stay.label} · ${CHANNEL_LABELS[info.stay.channel]} · ${
      info.nights
    } nuit${info.nights > 1 ? 's' : ''} (${formatFR(info.stay.from)} → ${formatFR(
      info.stay.to
    )})${info.stay.href ? ' — cliquer pour ouvrir la réservation' : ''}`;

    return (
      <span
        title={tooltip}
        onMouseEnter={() => setHovered(info)}
        onFocus={() => setHovered(info)}
        className="flex h-full w-full items-center justify-center font-medium text-cream"
        style={{
          backgroundColor: info.color,
          // Les extrémités arrondies séparent visuellement deux séjours
          // qui se suivent sans jour libre entre eux.
          borderTopLeftRadius: info.isStart ? 6 : 0,
          borderBottomLeftRadius: info.isStart ? 6 : 0,
          borderTopRightRadius: info.isEnd ? 6 : 0,
          borderBottomRightRadius: info.isEnd ? 6 : 0,
          marginLeft: info.isStart ? 3 : 0,
          marginRight: info.isEnd ? 3 : 0,
          cursor: info.stay.href ? 'pointer' : 'default',
        }}
      >
        {day}
      </span>
    );
  };

  return (
    <div className="space-y-10">
      <div>
        <p className="eyebrow text-terracotta">Backoffice</p>
        <h1 className="mt-3 font-serif text-4xl text-ink">Calendrier</h1>
        <p className="mt-2 text-ink-mid">
          {counts.direct} séjour{counts.direct > 1 ? 's' : ''} en direct ·{' '}
          {counts.platform} via les plateformes · {counts.manual} blocage
          {counts.manual > 1 ? 's' : ''} manuel{counts.manual > 1 ? 's' : ''}
        </p>
      </div>

      {(error || platformError) && (
        <p className="rounded-ui bg-terracotta/10 px-4 py-3 text-sm text-terracotta-dark">
          {error ??
            'Les calendriers des plateformes sont momentanément injoignables : cette vue peut être incomplète.'}
        </p>
      )}

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {(['direct', 'airbnb', 'abritel', 'booking', 'manual'] as const).map((c) => (
          <span key={c} className="flex items-center gap-2 text-ink-mid">
            <span
              className="inline-block h-3 w-3 rounded-sm"
              style={{ backgroundColor: CHANNEL_COLORS[c][0] }}
            />
            {CHANNEL_LABELS[c]}
          </span>
        ))}
      </div>

      {/* Bandeau de survol : évite une infobulle flottante, qui serait coupée
          par le défilement horizontal du calendrier. */}
      <div
        className="min-h-[4.5rem] rounded-ui bg-cream px-5 py-4"
        aria-live="polite"
      >
        {hovered ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-serif text-xl text-ink">{hovered.stay.label}</p>
              <p className="mt-0.5 text-sm text-stone">
                {CHANNEL_LABELS[hovered.stay.channel]} · {hovered.nights} nuit
                {hovered.nights > 1 ? 's' : ''} · {formatFR(hovered.stay.from)} →{' '}
                {formatFR(hovered.stay.to)}
              </p>
            </div>
            {hovered.stay.href && (
              <button
                type="button"
                onClick={() => router.push(hovered.stay.href!)}
                className="rounded-ui border border-terracotta/40 px-4 py-2 text-xs uppercase tracking-[0.1em] text-terracotta-dark transition-colors hover:bg-terracotta/10"
              >
                Ouvrir la réservation
              </button>
            )}
          </div>
        ) : (
          <p className="text-sm text-stone">
            Survolez un jour réservé pour voir le nom du voyageur, cliquez pour ouvrir
            sa réservation.
          </p>
        )}
      </div>

      <div
        className="overflow-x-auto rounded-ui bg-cream p-4 sm:p-6"
        onMouseLeave={() => setHovered(null)}
      >
        <DayPicker
          mode="default"
          locale={fr}
          numberOfMonths={3}
          weekStartsOn={1}
          fromMonth={new Date()}
          components={{ DayContent: DayCell }}
          onDayClick={(day) => {
            const info = dayMap.get(toISO(day));
            if (info?.stay.href) router.push(info.stay.href);
          }}
          classNames={{ day: 'rdp-day admin-day' }}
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
