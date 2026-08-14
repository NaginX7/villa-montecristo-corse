import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { villaData } from '@/lib/content';
import { listBookingsForReminder, markReminderSent } from '@/lib/db/bookings';
import { listPublishedArticles } from '@/lib/db/articles';
import type { Booking } from '@/lib/db/schema';
import type { Article } from '@/lib/blog';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const FROM = process.env.EMAIL_FROM ?? 'Villa Monte-Cristo <onboarding@resend.dev>';
const OWNER = process.env.EMAIL_OWNER ?? villaData.email;
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://villa-montecristo-corse.fr';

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

function reminderHtml(booking: Booking, articles: Article[]): string {
  const firstName = booking.firstName ?? '';

  const recap = `
    <table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:15px;color:#1a1a18;margin:20px 0">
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
    </table>`;

  const nearby = villaData.distances
    .slice(0, 4)
    .map(
      (d) =>
        `<li style="margin:6px 0;color:#3a3a36"><strong>${esc(d.name)}</strong> — <span style="color:#8a857a">${esc(
          d.distance
        )}</span></li>`
    )
    .join('');

  const articleLinks = articles
    .slice(0, 4)
    .map(
      (a) =>
        `<li style="margin:8px 0"><a href="${siteUrl}/blog/${a.slug}" style="color:#c4714a;text-decoration:none">${esc(
          a.title
        )}</a></li>`
    )
    .join('');

  return `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;background:#fdfaf7;padding:32px;border:1px solid #e8ddd0">
    <h1 style="font-size:22px;color:#c4714a;margin:0 0 4px">Votre séjour approche, ${esc(
      firstName
    )} !</h1>
    <p style="color:#3a3a36;margin:0 0 8px">
      Plus que quelques jours avant votre arrivée à la <strong>${villaData.name}</strong>,
      à ${villaData.location}. Voici un rappel de votre séjour et quelques idées
      pour le préparer.
    </p>
    ${recap}

    <h2 style="font-size:16px;color:#1a1a18;margin:28px 0 8px">À deux pas de la villa</h2>
    <ul style="margin:0;padding-left:18px;font-size:15px;line-height:1.6">${nearby}</ul>

    ${
      articleLinks
        ? `<h2 style="font-size:16px;color:#1a1a18;margin:28px 0 8px">Nos guides pour préparer vos visites</h2>
    <ul style="margin:0;padding-left:18px;font-size:15px;line-height:1.6">${articleLinks}</ul>
    <p style="margin:16px 0 0">
      <a href="${siteUrl}/decouvrir-la-region" style="color:#c4714a;font-weight:bold;text-decoration:none">Découvrir toute la région →</a>
    </p>`
        : ''
    }

    <p style="margin:28px 0 0;color:#3a3a36;line-height:1.7">
      Une question avant de venir ? Écrivez-nous ou appelez-nous :<br/>
      Téléphone : <a href="tel:${villaData.phoneHref}" style="color:#2a6b8a">${villaData.phone}</a><br/>
      Email : <a href="mailto:${villaData.email}" style="color:#2a6b8a">${villaData.email}</a>
    </p>
    <p style="margin:24px 0 0;font-size:13px;color:#8a857a">À très bientôt en Corse !</p>
  </div>`;
}

// Relance d'avant-séjour (J-7). Déclenchée quotidiennement par Vercel Cron
// (voir vercel.json). Vercel joint l'en-tête « Authorization: Bearer
// $CRON_SECRET » : sans le bon secret, l'endpoint refuse — il ne peut donc pas
// être déclenché publiquement.
export async function GET(request: Request) {
  if (request.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ ok: true, sent: 0, note: 'RESEND_API_KEY absente' });
  }

  const due = await listBookingsForReminder(7);
  if (due.length === 0) {
    return NextResponse.json({ ok: true, sent: 0, total: 0 });
  }

  const articles = await listPublishedArticles();
  const resend = new Resend(apiKey);
  let sent = 0;

  for (const booking of due) {
    try {
      const { error } = await resend.emails.send({
        from: FROM,
        to: booking.email as string, // garanti non nul par listBookingsForReminder
        replyTo: OWNER,
        subject: `Votre séjour à la ${villaData.name} approche`,
        html: reminderHtml(booking, articles),
      });
      if (error) {
        console.error('[cron] relance refusée par Resend', booking.id, error);
        continue;
      }
      // Marqué APRÈS l'envoi : un échec laisse la relance éligible au prochain run.
      await markReminderSent(booking.id);
      sent += 1;
    } catch (err) {
      console.error('[cron] relance impossible', booking.id, err);
    }
  }

  return NextResponse.json({ ok: true, sent, total: due.length });
}
