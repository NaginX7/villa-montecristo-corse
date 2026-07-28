'use client';

import { useState } from 'react';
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

/** Formulaire de contact : prénom, nom, email, message. Le message part vers la
 *  boîte de la villa (resa@…) via /api/contact.
 *
 *  Composant partagé entre la modale (ContactModal) et la page /contact : une
 *  seule source pour la validation, l'envoi et l'écran de succès. */
export function ContactForm({
  intro,
  onSuccess,
}: {
  intro?: React.ReactNode;
  /** Appelé après un envoi réussi — la modale s'en sert pour se refermer. */
  onSuccess?: () => void;
}) {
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
      reset();
      setStatus('success');
      onSuccess?.();
    } catch (err) {
      setStatus('error');
      setServerError(err instanceof Error ? err.message : 'Une erreur est survenue.');
    }
  };

  if (status === 'success') {
    return (
      <div className="py-12 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-maquis text-cream">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h3 className="mt-6 font-serif text-3xl text-ink">Message envoyé !</h3>
        <p className="mt-3 text-ink-mid">Nous vous répondons au plus vite.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {intro}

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
