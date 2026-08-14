'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useBooking } from './BookingContext';
import { villaData } from '@/lib/content';
import { SECTION_LINKS } from '@/lib/home-nav';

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
