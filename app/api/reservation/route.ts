import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { reservationSchema } from '@/lib/reservation-schema';
import { calcPrice, formatEuro, OPEN_SEASON_LABEL } from '@/lib/pricing';
import { isRangeAvailable } from '@/lib/availability';
import { getPlatformAvailability, overlapsRanges } from '@/lib/ical';
import { isDatabaseConfigured } from '@/lib/db';
import { createBooking, hasConflict, setBookingEmailStatus } from '@/lib/db/bookings';
import { getPricingConfig } from '@/lib/db/settings';

/** Trace le résultat de l'envoi sans jamais faire échouer la requête. */
async function recordEmailStatus(
  id: number | null,
  status: 'sent' | 'failed' | 'skipped',
  error?: string
) {
  if (id === null) return;
  try {
    await setBookingEmailStatus(id, status, error);
  } catch (err) {
    console.error('[reservation] statut email non enregistre', err);
  }
}
import { villaData } from '@/lib/content';

export const runtime = 'nodejs';

const FROM = process.env.EMAIL_FROM ?? 'Villa Monte-Cristo <onboarding@resend.dev>';
const OWNER = process.env.EMAIL_OWNER ?? villaData.email;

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

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export async function POST(request: Request) {
  // 1. Parse + validation
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Corps de requête invalide.' }, { status: 400 });
  }

  const parsed = reservationSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Données invalides.', issues: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const data = parsed.data;

  // Le calendrier bloque déjà ces dates côté client — on revalide ici, un
  // formulaire pouvant toujours être contourné.
  if (!isRangeAvailable(new Date(data.checkIn), new Date(data.checkOut))) {
    return NextResponse.json(
      {
        error: `Ces dates ne sont pas disponibles. La villa se loue ${OPEN_SEASON_LABEL}.`,
      },
      { status: 422 }
    );
  }

  // Puis contre les calendriers des plateformes. Si la synchronisation est
  // indisponible, on laisse passer : les propriétaires valident chaque demande.
  try {
    const { ranges } = await getPlatformAvailability();
    if (overlapsRanges(new Date(data.checkIn), new Date(data.checkOut), ranges)) {
      return NextResponse.json(
        { error: 'Ces dates viennent d’être réservées. Merci d’en choisir d’autres.' },
        { status: 409 }
      );
    }
  } catch (err) {
    console.error('[reservation] verification calendrier indisponible', err);
  }

  // Enfin contre les réservations déjà enregistrées en base.
  if (isDatabaseConfigured()) {
    try {
      if (await hasConflict(data.checkIn, data.checkOut)) {
        return NextResponse.json(
          { error: 'Ces dates viennent d’être réservées. Merci d’en choisir d’autres.' },
          { status: 409 }
        );
      }
    } catch (err) {
      console.error('[reservation] verification base indisponible', err);
    }
  }

  // Tarifs et séjour minimum en vigueur (modifiables depuis le backoffice).
  const pricing = await getPricingConfig();
  const price = calcPrice(new Date(data.checkIn), new Date(data.checkOut), pricing);

  if (price.nights < pricing.minNights) {
    return NextResponse.json(
      { error: `Le séjour minimum est de ${pricing.minNights} nuits.` },
      { status: 422 }
    );
  }
  if (price.closedNights > 0) {
    return NextResponse.json(
      { error: `La villa est fermée sur une partie de ces dates.` },
      { status: 422 }
    );
  }

  const fullName = `${data.firstName} ${data.lastName}`;

  // Enregistrement AVANT l'envoi des emails : si Resend tombe, la demande est
  // malgré tout conservée et visible dans le backoffice. C'est le point qui
  // évite de perdre une réservation.
  let savedId: number | null = null;
  if (isDatabaseConfigured()) {
    try {
      const saved = await createBooking({
        source: 'direct',
        status: 'pending',
        checkIn: data.checkIn,
        checkOut: data.checkOut,
        guests: data.guests,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        message: data.message,
        totalPrice: price.total,
        nights: price.nights,
      });
      savedId = saved.id;
    } catch (err) {
      // Ne jamais bloquer le voyageur pour un souci de base de données.
      console.error('[reservation] enregistrement impossible', err);
    }
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('[reservation] RESEND_API_KEY manquante — email non envoyé.');
    // La demande est enregistrée : inutile d'inquiéter le voyageur, elle sera
    // traitée depuis le backoffice — qui signalera l'email non parti.
    if (savedId !== null) {
      await recordEmailStatus(savedId, 'skipped', 'RESEND_API_KEY absente');
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json(
      {
        error:
          'Le service d’envoi d’email n’est pas configuré. Réessayez plus tard ou appelez-nous.',
      },
      { status: 500 }
    );
  }

  const resend = new Resend(apiKey);

  const recap = `
    <table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:15px;color:#1a1a18">
      <tr><td style="padding:6px 0;color:#8a857a">Arrivée</td><td style="padding:6px 0;text-align:right">${formatDate(
        data.checkIn
      )}</td></tr>
      <tr><td style="padding:6px 0;color:#8a857a">Départ</td><td style="padding:6px 0;text-align:right">${formatDate(
        data.checkOut
      )}</td></tr>
      <tr><td style="padding:6px 0;color:#8a857a">Nuits</td><td style="padding:6px 0;text-align:right">${
        price.nights
      }</td></tr>
      <tr><td style="padding:6px 0;color:#8a857a">Voyageurs</td><td style="padding:6px 0;text-align:right">${
        data.guests
      }</td></tr>
      <tr><td style="padding:6px 0;color:#8a857a">Hébergement</td><td style="padding:6px 0;text-align:right">${formatEuro(
        price.accommodation
      )}</td></tr>
      <tr><td style="padding:6px 0;color:#8a857a">Ménage</td><td style="padding:6px 0;text-align:right">${formatEuro(
        price.cleaningFee
      )}</td></tr>
      <tr><td style="padding:12px 0 0;font-weight:600;border-top:1px solid #e8ddd0">Total estimé</td><td style="padding:12px 0 0;text-align:right;font-weight:600;border-top:1px solid #e8ddd0">${formatEuro(
        price.total
      )}</td></tr>
    </table>`;

  const ownerHtml = `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;background:#fdfaf7;padding:32px;border:1px solid #e8ddd0">
    <h1 style="font-size:22px;color:#c4714a;margin:0 0 4px">Nouvelle demande de réservation</h1>
    <p style="color:#3a3a36;margin:0 0 24px">${esc(fullName)} souhaite réserver la ${villaData.name}.</p>
    ${recap}
    <h2 style="font-size:16px;color:#1a1a18;margin:28px 0 8px">Coordonnées du voyageur</h2>
    <p style="margin:0;color:#3a3a36;line-height:1.7">
      <strong>${esc(fullName)}</strong><br/>
      Email : <a href="mailto:${esc(data.email)}" style="color:#2a6b8a">${esc(data.email)}</a><br/>
      Téléphone : <a href="tel:${esc(data.phone)}" style="color:#2a6b8a">${esc(data.phone)}</a>
    </p>
    ${
      data.message
        ? `<h2 style="font-size:16px;color:#1a1a18;margin:24px 0 8px">Message</h2><p style="margin:0;color:#3a3a36;white-space:pre-wrap">${esc(
            data.message
          )}</p>`
        : ''
    }
    <p style="margin:28px 0 0;font-size:13px;color:#8a857a">Répondez directement à cet email pour contacter ${esc(
      data.firstName
    )}.</p>
  </div>`;

  const guestHtml = `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;background:#fdfaf7;padding:32px;border:1px solid #e8ddd0">
    <h1 style="font-size:22px;color:#c4714a;margin:0 0 4px">Merci pour votre demande, ${esc(
      data.firstName
    )} !</h1>
    <p style="color:#3a3a36;margin:0 0 24px">
      Nous avons bien reçu votre demande de réservation pour la <strong>${villaData.name}</strong>
      à ${villaData.location}. Nous revenons vers vous sous 2 heures pour confirmer les disponibilités.
    </p>
    ${recap}
    <p style="margin:24px 0 0;color:#3a3a36">
      Une question d’ici là ? Contactez-nous directement :<br/>
      Téléphone : <a href="tel:${villaData.phoneHref}" style="color:#2a6b8a">${villaData.phone}</a><br/>
      Email : <a href="mailto:${villaData.email}" style="color:#2a6b8a">${villaData.email}</a>
    </p>
    <p style="margin:24px 0 0;font-size:13px;color:#8a857a">
      En réservant en direct, vous bénéficiez du meilleur prix garanti, sans frais de service de plateforme.
    </p>
  </div>`;

  // 2. Envoi des deux emails
  try {
    const [ownerRes, guestRes] = await Promise.all([
      resend.emails.send({
        from: FROM,
        to: OWNER,
        replyTo: data.email,
        subject: `Réservation ${villaData.shortName} — ${esc(fullName)} (${price.nights} nuits)`,
        html: ownerHtml,
      }),
      resend.emails.send({
        from: FROM,
        to: data.email,
        replyTo: OWNER,
        subject: `Votre demande pour la ${villaData.name} a bien été reçue`,
        html: guestHtml,
      }),
    ]);

    if (ownerRes.error || guestRes.error) {
      const detail = [ownerRes.error?.message, guestRes.error?.message]
        .filter(Boolean)
        .join(' | ');
      console.error('[reservation] Resend error', ownerRes.error, guestRes.error);
      if (savedId !== null) {
        await recordEmailStatus(savedId, 'failed', detail);
        return NextResponse.json({ ok: true });
      }
      return NextResponse.json(
        { error: 'L’envoi de l’email a échoué. Merci de réessayer.' },
        { status: 500 }
      );
    }

    await recordEmailStatus(savedId, 'sent');
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[reservation] Exception', err);
    if (savedId !== null) {
      await recordEmailStatus(
        savedId,
        'failed',
        err instanceof Error ? err.message : 'erreur inconnue'
      );
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json(
      { error: 'Une erreur est survenue. Merci de réessayer ou de nous appeler.' },
      { status: 500 }
    );
  }
}
