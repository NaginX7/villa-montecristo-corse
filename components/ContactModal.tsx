'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { villaData } from '@/lib/content';
import { contactSchema, type ContactInput } from '@/lib/contact-schema';

type Status = 'idle' | 'loading' | 'success' | 'error';

function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Modale de contact : nom, prénom, email, message. Le message part vers la
 *  boîte de la villa (resa@…). Reprend l'ossature de BookingModal (portail,
 *  verrouillage du scroll, fermeture Échap) sans le calendrier ni le prix. */
export function ContactModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { firstName: '', lastName: '', email: '', message: '' },
  });

  useEffect(() => setMounted(true), []);

  // Remise à zéro à chaque ouverture.
  useEffect(() => {
    if (!open) return;
    setStatus('idle');
    setServerError(null);
  }, [open]);

  // Verrouille le scroll du body + fermeture à la touche Échap.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const onSubmit = async (data: ContactInput) => {
    setStatus('loading');
    setServerError(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? 'Une erreur est survenue.');
      }
      setStatus('success');
      setTimeout(() => {
        onClose();
        reset();
        setStatus('idle');
      }, 3000);
    } catch (err) {
      setStatus('error');
      setServerError(err instanceof Error ? err.message : 'Une erreur est survenue.');
    }
  };

  if (!mounted || !open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto p-4 sm:items-center"
      style={{ backgroundColor: 'rgba(26,26,24,0.75)' }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Nous contacter"
    >
      <div className="my-auto w-full max-w-[520px] rounded-ui bg-cream shadow-2xl">
        {/* En-tête */}
        <div className="flex items-start justify-between gap-4 border-b border-ink/10 px-6 py-5">
          <div>
            <p className="eyebrow text-terracotta">Une question ?</p>
            <h2 className="mt-1 font-serif text-2xl text-ink">Nous contacter</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="flex h-9 w-9 items-center justify-center rounded-ui text-stone transition-colors hover:bg-sand hover:text-ink"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {status === 'success' ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-maquis text-cream">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3 className="mt-6 font-serif text-3xl text-ink">Message envoyé !</h3>
            <p className="mt-3 text-ink-mid">Nous vous répondons au plus vite.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-6">
            <p className="text-sm leading-relaxed text-ink-mid">
              Écrivez-nous directement : votre message arrive dans la boîte des
              propriétaires, qui vous répondent en général sous quelques heures.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Prénom" error={errors.firstName?.message}>
                <input className="field-input" autoComplete="given-name" {...register('firstName')} />
              </Field>
              <Field label="Nom" error={errors.lastName?.message}>
                <input className="field-input" autoComplete="family-name" {...register('lastName')} />
              </Field>
              <Field label="Email" error={errors.email?.message} className="sm:col-span-2">
                <input
                  type="email"
                  className="field-input"
                  autoComplete="email"
                  {...register('email')}
                />
              </Field>
              <Field label="Message" error={errors.message?.message} className="sm:col-span-2">
                <textarea
                  rows={5}
                  className="field-input resize-none"
                  placeholder="Votre question sur la villa, vos dates, un besoin particulier…"
                  {...register('message')}
                />
              </Field>
            </div>

            {status === 'error' && serverError && (
              <p className="mt-4 rounded-ui bg-terracotta/10 px-4 py-3 text-sm text-terracotta-dark">
                {serverError}
              </p>
            )}

            <button
              type="submit"
              disabled={status === 'loading'}
              className="btn-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-70"
            >
              {status === 'loading' ? (
                <>
                  <Spinner /> Envoi en cours…
                </>
              ) : (
                'Envoyer mon message'
              )}
            </button>
            <p className="mt-3 text-center text-xs text-stone">
              Ou par téléphone :{' '}
              <a href={`tel:${villaData.phoneHref}`} className="text-terracotta hover:text-terracotta-dark">
                {villaData.phone}
              </a>
            </p>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}

function Field({
  label,
  error,
  children,
  className = '',
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="field-label">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-terracotta-dark">{error}</p>}
    </div>
  );
}
