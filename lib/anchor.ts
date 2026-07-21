// Identifiants d'ancre HTML, partagés entre le calendrier et la liste des
// réservations : le calendrier renvoie vers la carte correspondante.
//
// Les UID iCal contiennent des caractères ("@", ".") qui compliquent leur
// usage direct dans une URL : on les normalise.

export function anchorId(prefix: string, raw: string | number): string {
  const slug = String(raw)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return `${prefix}-${slug || 'x'}`;
}
