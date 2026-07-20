// Génération du calendrier .ics publié à destination d'Airbnb, Abritel et
// Booking, afin que les réservations prises en direct bloquent aussi ces
// plateformes (le sens inverse de lib/ical.ts).
//
// Le format iCalendar (RFC 5545) est strict : fins de ligne CRLF, échappement
// des caractères spéciaux, et repliage des lignes de plus de 75 octets.

export type ExportEvent = {
  from: string; // AAAA-MM-JJ, première nuit occupée
  to: string; // AAAA-MM-JJ, DTEND exclusif (jour du départ)
  summary: string;
  uid: string;
};

/** AAAA-MM-JJ -> AAAAMMJJ */
function toIcalDate(iso: string): string {
  return iso.replace(/-/g, '');
}

/** Les virgules, points-virgules et antislashs doivent être échappés dans les
 *  valeurs texte, sous peine de casser la structure du fichier. */
function escapeText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/** Replie les lignes à 75 octets, la suite étant préfixée d'une espace.
 *  On compte en octets et non en caractères : un accent en occupe deux. */
function foldLine(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;

  const parts: string[] = [];
  let current = '';
  let currentBytes = 0;

  for (const char of line) {
    const size = encoder.encode(char).length;
    // 74 pour laisser la place à l'espace de continuation.
    if (currentBytes + size > (parts.length === 0 ? 75 : 74)) {
      parts.push(current);
      current = '';
      currentBytes = 0;
    }
    current += char;
    currentBytes += size;
  }
  if (current) parts.push(current);

  return parts.join('\r\n ');
}

function stamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
  );
}

export function buildIcal(events: ExportEvent[], calendarName: string): string {
  const now = stamp(new Date());

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Villa Monte-Cristo//Reservation directe//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeText(calendarName)}`,
  ];

  for (const ev of events) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.uid}`,
      `DTSTAMP:${now}`,
      `DTSTART;VALUE=DATE:${toIcalDate(ev.from)}`,
      `DTEND;VALUE=DATE:${toIcalDate(ev.to)}`,
      `SUMMARY:${escapeText(ev.summary)}`,
      'TRANSP:OPAQUE',
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');

  return lines.map(foldLine).join('\r\n') + '\r\n';
}
