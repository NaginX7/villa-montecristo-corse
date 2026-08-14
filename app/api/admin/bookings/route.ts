import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { Resend } from 'resend';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth';
import { isDatabaseConfigured } from '@/lib/db';
import { deleteBooking, getBookingStatus, updateBookingStatus } from '@/lib/db/bookings';
import { BOOKING_STATUSES, type Booking, type BookingStatus } from '@/lib/db/schema';
import { formatEuro } from '@/lib/pricing';
import { villaData } from '@/lib/content';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const FROM = process.env.EMAIL_FROM ?? 'Villa Monte-Cristo <onboarding@resend.dev>';
const OWNER = process.env.EMAIL_OWNER ?? villaData.email;

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/** Prévient le voyageur que sa demande a été confirmée. Ne fait jamais échouer
 *  la requête : la mise à jour du statut a déjà réussi, l'email est un plus. */
async function notifyGuestConfirmed(booking: Booking): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !booking.email) return;

  const firstName = booking.firstName ?? '';
  const recap = `
    <table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:15px;color:#1a1a18;margin:24px 0">
      <tr><td style="padding:6px 0;color:#8a857a">Arrivée</td><td style="padding:6px 0;text-align:right">${formatDate(
        booking.checkIn
      )}</td></tr>
      <tr><td style="padding:6px 0;color:#8a857a">Départ</td><td style="padding:6px 0;text-align:right">${formatDate(
        booking.checkOut
      )}</td></tr>
      ${
        booking.nights != null
          ? `<tr><td style="padding:6px 0;color:#8a857a">Nuits</td><td style="padding:6px 0;text-align:right">${booking.nights}</td></tr>`
          : ''
      }
      <tr><td style="padding:6px 0;color:#8a857a">Voyageurs</td><td style="padding:6px 0;text-align:right">${
        booking.guests
      }</td></tr>
      ${
        booking.totalPrice != null
          ? `<tr><td style="padding:12px 0 0;font-weight:600;border-top:1px solid #e8ddd0">Total</td><td style="padding:12px 0 0;text-align:right;font-weight:600;border-top:1px solid #e8ddd0">${formatEuro(
              booking.totalPrice
            )}</td></tr>`
          : ''
      }
    </table>`;

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;background:#fdfaf7;padding:32px;border:1px solid #e8ddd0">
    <h1 style="font-size:22px;color:#c4714a;margin:0 0 4px">Votre séjour est confirmé, ${esc(
      firstName
    )} !</h1>
    <p style="color:#3a3a36;margin:0 0 8px">
      Nous avons le plaisir de vous confirmer votre réservation à la
      <strong>${villaData.name}</strong>, à ${villaData.location}. Nous avons hâte
      de vous accueillir.
    </p>
    ${recap}
    <p style="margin:24px 0 0;color:#3a3a36;line-height:1.7">
      Nous reviendrons vers vous avec les informations pratiques (arrivée, remise
      des clés) à l’approche de votre séjour. D’ici là, pour toute question :<br/>
      Téléphone : <a href="tel:${villaData.phoneHref}" style="color:#2a6b8a">${villaData.phone}</a><br/>
      Email : <a href="mailto:${villaData.email}" style="color:#2a6b8a">${villaData.email}</a>
    </p>
    <p style="margin:24px 0 0;font-size:13px;color:#8a857a">
      Merci de votre confiance et de votre réservation en direct.
    </p>
  </div>`;

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: FROM,
      to: booking.email,
      replyTo: OWNER,
      subject: `Votre réservation à la ${villaData.name} est confirmée`,
      html,
    });
    if (error) console.error('[admin] email de confirmation refusé par Resend', error);
  } catch (err) {
    console.error('[admin] envoi de l’email de confirmation impossible', err);
  }
}

// Le middleware protège déjà /admin, mais pas /api : on revalide la session ici,
// sinon n'importe qui pourrait modifier un statut avec une simple requête.
async function requireAdmin(): Promise<boolean> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  return Boolean(await verifySessionToken(token));
}

export async function PATCH(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Base de données absente.' }, { status: 503 });
  }

  let id: unknown;
  let status: unknown;
  try {
    const body = await request.json();
    id = body?.id;
    status = body?.status;
  } catch {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }

  if (typeof id !== 'number' || !Number.isInteger(id)) {
    return NextResponse.json({ error: 'Identifiant invalide.' }, { status: 400 });
  }
  if (typeof status !== 'string' || !BOOKING_STATUSES.includes(status as BookingStatus)) {
    return NextResponse.json({ error: 'Statut invalide.' }, { status: 400 });
  }

  try {
    // Statut avant mise à jour : l'email ne part qu'à la bascule vers
    // « confirmé », pas à chaque re-confirmation.
    const previous = await getBookingStatus(id);
    const booking = await updateBookingStatus(id, status as BookingStatus);

    if (booking && status === 'confirmed' && previous !== 'confirmed') {
      await notifyGuestConfirmed(booking);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[admin] mise a jour du statut impossible', err);
    return NextResponse.json({ error: 'Mise à jour impossible.' }, { status: 500 });
  }
}

// Suppression définitive d'une demande.
export async function DELETE(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Base de données absente.' }, { status: 503 });
  }

  let id: unknown;
  try {
    const body = await request.json();
    id = body?.id;
  } catch {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }

  if (typeof id !== 'number' || !Number.isInteger(id)) {
    return NextResponse.json({ error: 'Identifiant invalide.' }, { status: 400 });
  }

  try {
    const status = await getBookingStatus(id);
    if (status === null) {
      return NextResponse.json({ error: 'Demande introuvable.' }, { status: 404 });
    }
    // Garde-fou : on ne supprime que ce qui a été refusé au préalable. Sans
    // cette vérification côté serveur, une requête forgée pourrait effacer une
    // réservation confirmée — action irréversible.
    if (status !== 'cancelled') {
      return NextResponse.json(
        { error: 'Seule une demande refusée peut être supprimée.' },
        { status: 409 }
      );
    }

    await deleteBooking(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[admin] suppression impossible', err);
    return NextResponse.json({ error: 'Suppression impossible.' }, { status: 500 });
  }
}
