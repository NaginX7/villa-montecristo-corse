'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useBooking } from './BookingContext';
import { villaData } from '@/lib/content';

const LINKS = [
  { label: 'La Villa', href: '#about' },
  { label: 'Équipements', href: '#amenities' },
  { label: 'Galerie', href: '#gallery' },
  { label: 'Hôtes', href: '#hosts' },
  { label: 'Avis', href: '#reviews' },
  { label: 'Localisation', href: '#location' },
  { label: 'FAQ', href: '#faq' },
];

export function Nav() {
  const { openBooking } = useBooking();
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
        <a
          href="#top"
          className="flex items-center gap-3"
          aria-label={`${villaData.name}, retour en haut`}
        >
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
        </a>

        <ul className="hidden items-center gap-8 lg:flex">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="text-sm tracking-wide text-ink-mid transition-colors hover:text-terracotta"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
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
            {LINKS.map((link) => (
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
