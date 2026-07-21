// Synchronisation entrante des calendriers des plateformes (Airbnb, Abritel/Vrbo,
// Booking.com) au format iCalendar (.ics).
//
// Les URL des flux sont des SECRETS (elles exposent les réservations) : elles
// vivent uniquement côté serveur, dans les variables d'environnement, et ne sont
// jamais renvoyées au navigateur. Seules les dates bloquées le sont.

import type { DateRange } from './availability';

export type FeedSource = {
  name: string;
  ok: boolean;
  count: number;
  error?: string;
};

export type PlatformAvailability = {
  ranges: PlatformRange[];
  sources: FeedSource[];
};

type IcalEvent = {
  start: Date;
  end: Date | null;
  summary: string;
  uid: string;
  description: string;
};

/** Origine d'une période, pour ventiler les statistiques par canal. */
export type Platform = 'airbnb' | 'abritel' | 'booking';

/** Une période issue d'une plateforme, avec son origine et sa nature.
 *  `blocked` correspond aux dates que l'hôte a fermées lui-même sur la
 *  plateforme : elles rendent la villa indisponible mais ne sont pas du
 *  chiffre d'affaires. */
export type PlatformRange = DateRange & {
  platform: Platform;
  kind: 'reserved' | 'blocked';
};

/** Une réservation plateforme enrichie, destinée au SEUL backoffice.
 *
 *  ⚠️ Contient des données personnelles (nom du voyageur, indice de téléphone,
 *  lien vers la réservation). Ne jamais l'exposer sur une route publique :
 *  `/api/availability` ne doit continuer à renvoyer que des dates. */
export type PlatformReservation = {
  id: string;
  platform: Platform;
  from: string; // AAAA-MM-JJ, première nuit
  to: string; // AAAA-MM-JJ, dernière nuit
  checkOut: string; // AAAA-MM-JJ, jour du départ
  nights: number;
  guestName: string | null;
  phoneHint: string | null;
  reservationUrl: string | null;
  /** Vrai quand le lien pointe vers le tableau de bord et non vers la
   *  réservation précise : toutes les plateformes ne fournissent pas d'URL. */
  urlIsGeneric: boolean;
  rawSummary: string;
};

// Durée de mise en cache des flux (30 min). Les plateformes relisent de toute
// façon les calendriers toutes les quelques heures : inutile d'interroger plus.
const CACHE_SECONDS = 1800;
const FETCH_TIMEOUT_MS = 8000;

function feeds() {
  return [
    { name: 'Airbnb', platform: 'airbnb' as Platform, url: process.env.ICAL_AIRBNB },
    { name: 'Abritel', platform: 'abritel' as Platform, url: process.env.ICAL_ABRITEL },
    { name: 'Booking.com', platform: 'booking' as Platform, url: process.env.ICAL_BOOKING },
  ].filter((f): f is { name: string; platform: Platform; url: string } =>
    Boolean(f.url)
  );
}

/** Distingue un séjour vendu d'une simple fermeture de dates par l'hôte.
 *
 *  Les plateformes n'ont pas de champ dédié : seul le libellé les sépare.
 *  Airbnb écrit « Reserved » pour une réservation et « Airbnb (Not available) »
 *  pour un blocage ; Booking utilise « CLOSED ». En cas de doute on retient
 *  `reserved` : mieux vaut surestimer l'activité commerciale que masquer un
 *  séjour réel dans les statistiques. */
export function classifyEvent(summary: string): 'reserved' | 'blocked' {
  const s = summary.toLowerCase();
  const blockedHints = [
    'not available',
    'unavailable',
    'closed',
    'blocked',
    'indisponible',
    'ferme',
    'fermé',
  ];
  return blockedHints.some((hint) => s.includes(hint)) ? 'blocked' : 'reserved';
}

/** Les lignes iCal longues sont repliées : une suite commençant par un espace
 *  ou une tabulation appartient à la ligne précédente (RFC 5545). */
function unfold(text: string): string {
  return text.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '');
}

/** Accepte les formats `AAAAMMJJ` et `AAAAMMJJTHHMMSSZ`.
 *  On ne garde que la partie date : un séjour se raisonne en nuits, et cela
 *  évite tout décalage de fuseau horaire. */
function parseIcalDate(value: string): Date | null {
  const m = value.trim().match(/^(\d{4})(\d{2})(\d{2})/);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

export function parseIcal(text: string): IcalEvent[] {
  const events: IcalEvent[] = [];
  let current: {
    start?: Date | null;
    end?: Date | null;
    summary?: string;
    uid?: string;
    description?: string;
  } | null = null;

  for (const line of unfold(text).split(/\r?\n/)) {
    if (line.startsWith('BEGIN:VEVENT')) {
      current = {};
      continue;
    }
    if (line.startsWith('END:VEVENT')) {
      if (current?.start) {
        events.push({
          start: current.start,
          end: current.end ?? null,
          summary: current.summary ?? '',
          uid: current.uid ?? '',
          description: current.description ?? '',
        });
      }
      current = null;
      continue;
    }
    if (!current) continue;

    const sep = line.indexOf(':');
    if (sep === -1) continue;
    // La clé peut porter des paramètres : "DTSTART;VALUE=DATE"
    const name = line.slice(0, sep).split(';')[0].trim().toUpperCase();
    const value = line.slice(sep + 1);

    if (name === 'DTSTART') current.start = parseIcalDate(value);
    else if (name === 'DTEND') current.end = parseIcalDate(value);
    else if (name === 'SUMMARY') current.summary = value.trim();
    else if (name === 'UID') current.uid = value.trim();
    else if (name === 'DESCRIPTION') current.description = value.trim();
  }

  return events;
}

/** Lien direct vers la réservation, quand la plateforme le fournit.
 *  Airbnb place une « Reservation URL » dans la description ; Booking et
 *  Abritel n'en fournissent pas, on renvoie alors leur tableau de bord. */
const PLATFORM_DASHBOARDS: Record<Platform, string> = {
  airbnb: 'https://www.airbnb.fr/hosting/reservations',
  booking: 'https://admin.booking.com',
  abritel: 'https://www.abritel.fr/gestion/reservations',
};

function extractReservationUrl(description: string): string | null {
  // Les descriptions iCal échappent les retours à la ligne en "\n".
  const cleaned = description.replace(/\\n/g, '\n');
  const match = cleaned.match(/https?:\/\/[^\s\\<>"']+/);
  return match ? match[0] : null;
}

/** Nom du voyageur, lorsqu'il figure dans le libellé.
 *  Airbnb écrit simplement « Reserved » ; Abritel et Booking font parfois
 *  suivre d'un nom. On écarte les libellés purement techniques. */
function extractGuestName(summary: string): string | null {
  const s = summary.trim();
  if (!s) return null;

  const separators = [' - ', ' – ', ': '];
  for (const sep of separators) {
    const i = s.indexOf(sep);
    if (i > -1) {
      const candidate = s.slice(i + sep.length).trim();
      if (candidate && !/^(reserved|not available|closed|blocked)$/i.test(candidate)) {
        return candidate;
      }
    }
  }

  // Un libellé qui n'est pas un mot-clé connu est probablement déjà un nom.
  if (!/^(reserved|réservé|reservation|réservation|busy|booked)$/i.test(s)) return s;
  return null;
}

function extractPhoneHint(description: string): string | null {
  const m = description.match(/(?:last\s*4\s*digits?|derniers?\s*chiffres?)[^\d]{0,12}(\d{2,4})/i);
  return m ? m[1] : null;
}

/** Convertit des événements iCal en plages de NUITS bloquées, bornes incluses.
 *  Dans un .ics, DTEND est exclusif : un séjour du 10 au 15 occupe les nuits du
 *  10 au 14, et le 15 (jour du départ) reste disponible pour une arrivée. */
export function eventsToRanges(events: IcalEvent[]): DateRange[] {
  const ranges: DateRange[] = [];

  for (const ev of events) {
    const from = new Date(ev.start);
    let to: Date;

    if (ev.end) {
      to = new Date(ev.end);
      to.setDate(to.getDate() - 1); // DTEND exclusif -> dernière nuit occupée
    } else {
      to = new Date(ev.start); // événement d'un seul jour
    }

    if (to < from) continue;
    ranges.push({ from, to });
  }

  return ranges;
}

/** Comme `eventsToRanges`, mais conserve l'origine et la nature de chaque
 *  période — nécessaire pour ventiler les statistiques par canal. */
function eventsToPlatformRanges(
  events: IcalEvent[],
  platform: Platform
): PlatformRange[] {
  const ranges: PlatformRange[] = [];

  // Boucle propre plutôt qu'un appel à eventsToRanges suivi d'un map indexé :
  // cette fonction écarte les événements invalides, ce qui décalerait les
  // index et associerait un libellé au mauvais séjour.
  for (const ev of events) {
    const from = new Date(ev.start);
    const to = ev.end ? new Date(ev.end) : new Date(ev.start);
    if (ev.end) to.setDate(to.getDate() - 1); // DTEND exclusif
    if (to < from) continue;
    ranges.push({ from, to, platform, kind: classifyEvent(ev.summary) });
  }

  return ranges;
}

async function fetchFeed(url: string): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'text/calendar,text/plain,*/*' },
      next: { revalidate: CACHE_SECONDS },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

/** Récupère et fusionne les calendriers de toutes les plateformes configurées.
 *  Un flux en échec n'empêche jamais les autres de fonctionner : le calendrier
 *  reste utilisable, quitte à être moins à jour. */
export async function getPlatformAvailability(): Promise<PlatformAvailability> {
  const configured = feeds();
  if (configured.length === 0) return { ranges: [], sources: [] };

  const results = await Promise.allSettled(
    configured.map(async (feed) => {
      const text = await fetchFeed(feed.url);
      return eventsToPlatformRanges(parseIcal(text), feed.platform);
    })
  );

  const ranges: PlatformRange[] = [];
  const sources: FeedSource[] = [];

  results.forEach((result, i) => {
    const name = configured[i].name;
    if (result.status === 'fulfilled') {
      ranges.push(...result.value);
      sources.push({ name, ok: true, count: result.value.length });
    } else {
      // Message volontairement générique : ne jamais laisser fuiter l'URL secrète.
      const reason = result.reason;
      const message =
        reason instanceof Error && reason.name === 'AbortError'
          ? 'délai dépassé'
          : 'flux injoignable';
      console.error(`[ical] ${name} : échec de synchronisation (${message})`);
      sources.push({ name, ok: false, count: 0, error: message });
    }
  });

  return { ranges, sources };
}

function toISO(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/** Réservations des plateformes, enrichies pour le backoffice.
 *
 *  ⚠️ RÉSERVÉ AUX PAGES ADMIN : contient des données personnelles.
 *  Les dates simplement fermées par l'hôte sont écartées — ce ne sont pas des
 *  réservations. */
export async function getPlatformReservations(): Promise<{
  reservations: PlatformReservation[];
  sources: FeedSource[];
}> {
  const configured = feeds();
  if (configured.length === 0) return { reservations: [], sources: [] };

  const results = await Promise.allSettled(
    configured.map(async (feed) => {
      const text = await fetchFeed(feed.url);
      return { platform: feed.platform, events: parseIcal(text) };
    })
  );

  const reservations: PlatformReservation[] = [];
  const sources: FeedSource[] = [];

  results.forEach((result, i) => {
    const name = configured[i].name;
    if (result.status !== 'fulfilled') {
      sources.push({ name, ok: false, count: 0, error: 'flux injoignable' });
      return;
    }

    const { platform, events } = result.value;
    let count = 0;

    for (const ev of events) {
      if (classifyEvent(ev.summary) !== 'reserved') continue;

      const from = new Date(ev.start);
      const checkOut = ev.end ? new Date(ev.end) : new Date(ev.start);
      const to = new Date(checkOut);
      if (ev.end) to.setDate(to.getDate() - 1); // DTEND exclusif
      if (to < from) continue;

      const nights =
        Math.round((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24)) + 1;

      const url = extractReservationUrl(ev.description);
      count++;
      reservations.push({
        id: ev.uid || `${platform}-${toISO(from)}`,
        platform,
        from: toISO(from),
        to: toISO(to),
        checkOut: toISO(checkOut),
        nights,
        guestName: extractGuestName(ev.summary),
        phoneHint: extractPhoneHint(ev.description),
        reservationUrl: url ?? PLATFORM_DASHBOARDS[platform],
        urlIsGeneric: !url,
        rawSummary: ev.summary,
      });
    }

    sources.push({ name, ok: true, count });
  });

  // Les séjours à venir d'abord, puis les plus récents.
  reservations.sort((a, b) => a.from.localeCompare(b.from));

  return { reservations, sources };
}

/** Vrai si l'intervalle [from, to) chevauche l'une des plages bloquées. */
export function overlapsRanges(from: Date, to: Date, ranges: DateRange[]): boolean {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const end = new Date(to.getFullYear(), to.getMonth(), to.getDate());

  return ranges.some((r) => {
    const rFrom = new Date(r.from.getFullYear(), r.from.getMonth(), r.from.getDate());
    const rTo = new Date(r.to.getFullYear(), r.to.getMonth(), r.to.getDate());
    // Les nuits occupées vont de rFrom à rTo inclus ; le séjour va de start à end-1.
    return start <= rTo && rFrom < end;
  });
}
