import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { contactSchema } from '@/lib/contact-schema';
import { villaData } from '@/lib/content';

export const runtime = 'nodejs';

const FROM = process.env.EMAIL_FROM ?? 'Villa Monte-Cristo <onboarding@resend.dev>';
// Destinataire des messages de contact : la boîte de la villa.
const OWNER = process.env.EMAIL_OWNER ?? villaData.email;

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Corps de requête invalide.' }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Données invalides.', issues: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const data = parsed.data;
  const fullName = `${data.firstName} ${data.lastName}`;

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('[contact] RESEND_API_KEY manquante — email non envoyé.');
    return NextResponse.json(
      {
        error:
          'Le service d’envoi d’email n’est pas configuré. Réessayez plus tard ou appelez-nous.',
      },
      { status: 500 }
    );
  }

  const resend = new Resend(apiKey);

  const ownerHtml = `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;background:#fdfaf7;padding:32px;border:1px solid #e8ddd0">
    <h1 style="font-size:22px;color:#c4714a;margin:0 0 4px">Nouveau message depuis le site</h1>
    <p style="color:#3a3a36;margin:0 0 24px">${esc(fullName)} vous a écrit via le formulaire de contact de la FAQ.</p>
    <h2 style="font-size:16px;color:#1a1a18;margin:0 0 8px">Coordonnées</h2>
    <p style="margin:0 0 24px;color:#3a3a36;line-height:1.7">
      <strong>${esc(fullName)}</strong><br/>
      Email : <a href="mailto:${esc(data.email)}" style="color:#2a6b8a">${esc(data.email)}</a>
    </p>
    <h2 style="font-size:16px;color:#1a1a18;margin:0 0 8px">Message</h2>
    <p style="margin:0;color:#3a3a36;white-space:pre-wrap">${esc(data.message)}</p>
    <p style="margin:28px 0 0;font-size:13px;color:#8a857a">Répondez directement à cet email pour contacter ${esc(
      data.firstName
    )}.</p>
  </div>`;

  // Accusé de réception envoyé au visiteur.
  const guestHtml = `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;background:#fdfaf7;padding:32px;border:1px solid #e8ddd0">
    <h1 style="font-size:22px;color:#c4714a;margin:0 0 4px">Merci pour votre message, ${esc(
      data.firstName
    )} !</h1>
    <p style="color:#3a3a36;margin:0 0 24px">
      Nous avons bien reçu votre message et nous vous répondons en général sous
      quelques heures.
    </p>
    <h2 style="font-size:16px;color:#1a1a18;margin:0 0 8px">Votre message</h2>
    <p style="margin:0 0 24px;color:#3a3a36;white-space:pre-wrap">${esc(data.message)}</p>
    <p style="margin:24px 0 0;color:#3a3a36;line-height:1.7">
      Une question d’ici là ? Contactez-nous directement :<br/>
      Téléphone : <a href="tel:${villaData.phoneHref}" style="color:#2a6b8a">${villaData.phone}</a><br/>
      Email : <a href="mailto:${villaData.email}" style="color:#2a6b8a">${villaData.email}</a>
    </p>
    <p style="margin:28px 0 0;font-size:13px;color:#8a857a">${villaData.name} · ${villaData.location}</p>
  </div>`;

  try {
    const [ownerRes, guestRes] = await Promise.all([
      resend.emails.send({
        from: FROM,
        to: OWNER,
        replyTo: data.email,
        subject: `Message ${villaData.shortName} — ${esc(fullName)}`,
        html: ownerHtml,
      }),
      resend.emails.send({
        from: FROM,
        to: data.email,
        replyTo: OWNER,
        subject: `Votre message a bien été reçu — ${villaData.name}`,
        html: guestHtml,
      }),
    ]);

    // L'email au propriétaire est le critique : s'il échoue, le message est perdu.
    if (ownerRes.error) {
      console.error('[contact] Resend error (propriétaire)', ownerRes.error);
      return NextResponse.json(
        { error: 'L’envoi de l’email a échoué. Merci de réessayer.' },
        { status: 500 }
      );
    }
    // L'accusé de réception au visiteur est secondaire : on ne bloque pas dessus.
    if (guestRes.error) {
      console.error('[contact] accusé de réception non envoyé', guestRes.error);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[contact] Exception', err);
    return NextResponse.json(
      { error: 'Une erreur est survenue. Merci de réessayer ou de nous appeler.' },
      { status: 500 }
    );
  }
}
