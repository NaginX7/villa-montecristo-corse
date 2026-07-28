'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ContactForm } from './ContactForm';

/** Modale de contact. Reprend l'ossature de BookingModal (portail, verrouillage
 *  du scroll, fermeture Échap) et délègue le formulaire à ContactForm, partagé
 *  avec la page /contact. Après un envoi réussi, elle se referme d'elle-même. */
export function ContactModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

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

        <div className="px-6 py-6">
          <ContactForm
            intro={
              <p className="text-sm leading-relaxed text-ink-mid">
                Écrivez-nous directement : votre message arrive dans la boîte des
                propriétaires, qui vous répondent en général sous quelques heures.
              </p>
            }
            // Laisse voir l'écran de succès, puis referme la modale.
            onSuccess={() => setTimeout(onClose, 2500)}
          />
        </div>
      </div>
    </div>,
    document.body
  );
}
