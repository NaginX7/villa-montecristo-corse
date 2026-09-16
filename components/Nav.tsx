'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useBooking } from './BookingContext';
import { villaData } from '@/lib/content';
import { SECTION_LINKS } from '@/lib/home-nav';
import { COMMERCIAL_PAGES } from '@/lib/commercial-pages';

export function Nav() {
  const { openBooking } = useBooking();
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 backdrop-blur-md transition-colors duration-300 ${
        scrolled
          ? 'border-b border-ink/10 bg-cream/85'
          : 'border-b border-transparent bg-cream/40'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-container items-center justify-between px-5 sm:h-[72px] sm:px-8">
        {/* Sur l'accueil, le logo remonte en haut de page (#top) ; ailleurs, il
            ramène à l'accueil via un vrai lien de navigation. */}
        {isHome ? (
          <a
            href="#top"
            className="flex items-center gap-3"
            aria-label={`${villaData.name}, retour en haut`}
          >
            <LogoMark />
          </a>
        ) : (
          <Link
            href="/"
            className="flex items-center gap-3"
            aria-label={`${villaData.name}, retour à l’accueil`}
          >
            <LogoMark />
          </Link>
        )}

        <div className="flex items-center gap-4 sm:gap-6">
          <SejoursMenu />
          {/* Les ancres des sections vivent désormais dans la table des matières
              flottante (HomeToc). Le header pointe vers le blog. */}
          <Link
            href="/decouvrir-la-region"
            className="hidden text-sm tracking-wide text-ink-mid transition-colors hover:text-terracotta lg:inline-block"
          >
            Découvrir la région
          </Link>
          <Link
            href="/blog"
            className="hidden text-sm tracking-wide text-ink-mid transition-colors hover:text-terracotta lg:inline-block"
          >
            Le journal
          </Link>
          <Link
            href="/contact"
            className="hidden text-sm tracking-wide text-ink-mid transition-colors hover:text-terracotta lg:inline-block"
          >
            Contact
          </Link>
          <button
            type="button"
            onClick={() => openBooking()}
            className="btn-primary hidden px-6 py-3 text-xs sm:inline-flex"
          >
            Réserver
          </button>
          <button
            type="button"
            aria-label="Ouvrir le menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-ui text-ink lg:hidden"
          >
            <span className="sr-only">Menu</span>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="border-t border-ink/10 bg-cream/95 backdrop-blur-md lg:hidden">
          <ul className="mx-auto flex max-w-container flex-col px-5 py-3">
            {/* Sur mobile, faute de TOC flottante, les ancres restent dans le
                menu — mais uniquement sur la page d'accueil, où elles pointent. */}
            {isHome &&
              SECTION_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="block py-3 text-base text-ink-mid"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            {COMMERCIAL_PAGES.length > 0 && (
              <li>
                <p className="pt-3 text-xs uppercase tracking-[0.14em] text-stone">
                  Séjours
                </p>
                <ul>
                  {COMMERCIAL_PAGES.map((p) => (
                    <li key={p.path}>
                      <Link
                        href={p.path}
                        onClick={() => setMenuOpen(false)}
                        className="block py-3 text-base text-ink-mid"
                      >
                        {p.navLabel}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            )}
            <li>
              <Link
                href="/decouvrir-la-region"
                onClick={() => setMenuOpen(false)}
                className="block py-3 text-base text-ink-mid"
              >
                Découvrir la région
              </Link>
            </li>
            <li>
              <Link
                href="/blog"
                onClick={() => setMenuOpen(false)}
                className="block py-3 text-base text-ink-mid"
              >
                Le journal
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                onClick={() => setMenuOpen(false)}
                className="block py-3 text-base text-ink-mid"
              >
                Contact
              </Link>
            </li>
            <li className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  openBooking();
                }}
                className="btn-primary w-full"
              >
                Réserver
              </button>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}

/** Menu déroulant « Séjours » du header (desktop uniquement — la version
 *  mobile liste les mêmes liens à plat dans le menu déplié). Ouverture au
 *  clic (pas au survol, pour rester utilisable au clavier et au tactile) ;
 *  se ferme au clic extérieur ou à l'échappement. */
function SejoursMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (COMMERCIAL_PAGES.length === 0) return null;

  return (
    <div ref={ref} className="relative hidden lg:block">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 text-sm tracking-wide text-ink-mid transition-colors hover:text-terracotta"
      >
        Séjours
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          aria-hidden
        >
          <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <ul className="absolute left-1/2 top-full mt-3 w-64 -translate-x-1/2 rounded-ui border border-ink/10 bg-cream py-2 shadow-lg">
          {COMMERCIAL_PAGES.map((p) => (
            <li key={p.path}>
              <Link
                href={p.path}
                onClick={() => setOpen(false)}
                className="block px-4 py-2.5 text-sm text-ink-mid transition-colors hover:bg-sand hover:text-terracotta"
              >
                {p.navLabel}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Marque (logo + nom), partagée par les deux variantes du lien d'en-tête. */
function LogoMark() {
  return (
    <>
      <Image
        src={villaData.images.logo.src}
        alt={villaData.images.logo.alt}
        width={44}
        height={44}
        priority
        className="h-9 w-9 object-contain sm:h-11 sm:w-11"
      />
      <span className="font-serif text-xl leading-none tracking-tight text-ink sm:text-2xl">
        Villa <span className="text-terracotta">{villaData.shortName}</span>
      </span>
    </>
  );
}
