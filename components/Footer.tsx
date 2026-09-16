'use client';

import Image from 'next/image';
import Link from 'next/link';
import { villaData } from '@/lib/content';
import { useBooking } from './BookingContext';
import { COMMERCIAL_PAGES } from '@/lib/commercial-pages';

// Mêmes liens que le header : des pages du site, pas des ancres de section
// (qui ne mèneraient nulle part depuis un article ou la page contact).
const navLinks = [
  { label: 'Découvrir la région', href: '/decouvrir-la-region' },
  { label: 'Le journal', href: '/blog' },
  { label: 'Contact', href: '/contact' },
];

export function Footer() {
  const { openBooking } = useBooking();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink text-cream">
      <div className="mx-auto max-w-container px-5 py-20 sm:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-4">
              <Image
                src={villaData.images.logo.src}
                alt={villaData.images.logo.alt}
                width={56}
                height={56}
                className="h-14 w-14 object-contain"
              />
              <p className="font-serif text-3xl">
                Villa <span className="text-terracotta">{villaData.shortName}</span>
              </p>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/60">
              Location directe d’une villa d’exception à {villaData.location}. Meilleur
              prix garanti, sans commission ni frais de service.
            </p>
            <button
              type="button"
              onClick={() => openBooking()}
              className="btn-primary mt-8"
            >
              Réserver directement →
            </button>
          </div>

          <div>
            <p className="eyebrow text-cream/50">Naviguer</p>
            <ul className="mt-5 space-y-3">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-cream/75 transition-colors hover:text-terracotta"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {COMMERCIAL_PAGES.length > 0 && (
            <div>
              <p className="eyebrow text-cream/50">Nos séjours</p>
              <ul className="mt-5 space-y-3">
                {COMMERCIAL_PAGES.map((p) => (
                  <li key={p.path}>
                    <Link
                      href={p.path}
                      className="text-sm text-cream/75 transition-colors hover:text-terracotta"
                    >
                      {p.navLabel}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <p className="eyebrow text-cream/50">Contact</p>
            <ul className="mt-5 space-y-3 text-sm text-cream/75">
              <li>
                <a
                  href={`tel:${villaData.phoneHref}`}
                  className="transition-colors hover:text-terracotta"
                >
                  {villaData.phone}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${villaData.email}`}
                  className="transition-colors hover:text-terracotta"
                >
                  {villaData.email}
                </a>
              </li>
              <li className="text-cream/60">{villaData.location}</li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-cream/10 pt-8 text-xs text-cream/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {villaData.name}. Tous droits réservés.
          </p>
          <p>Réservation en direct · Zéro commission · Meilleur prix garanti</p>
        </div>
      </div>
    </footer>
  );
}
