'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { villaData } from '@/lib/content';

const LINKS = [
  { label: 'Tableau de bord', href: '/admin' },
  { label: 'Calendrier', href: '/admin/calendrier' },
  { label: 'Réservations', href: '/admin/reservations' },
  { label: 'Articles', href: '/admin/articles' },
  { label: 'Tarifs', href: '/admin/tarifs' },
  { label: 'Statistiques', href: '/admin/statistiques' },
];

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const logout = async () => {
    setLoggingOut(true);
    await fetch('/api/admin/logout', { method: 'POST' });
    router.replace('/admin/login');
    router.refresh();
  };

  return (
    <header className="border-b border-ink/10 bg-cream">
      <div className="mx-auto flex max-w-container flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4 sm:px-8">
        <Link href="/admin" className="flex items-center gap-2.5">
          <Image
            src={villaData.images.logo.src}
            alt=""
            width={32}
            height={32}
            className="h-8 w-8 object-contain"
          />
          <span className="font-serif text-lg leading-none text-ink">
            Administration
          </span>
        </Link>

        <nav className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {LINKS.map((link) => {
            const active =
              link.href === '/admin'
                ? pathname === '/admin'
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm transition-colors ${
                  active
                    ? 'font-medium text-terracotta'
                    : 'text-ink-mid hover:text-terracotta'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-4">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="text-sm text-ink-mid transition-colors hover:text-terracotta"
          >
            Voir le site ↗
          </a>
          <button
            type="button"
            onClick={logout}
            disabled={loggingOut}
            className="rounded-ui border border-ink/15 px-4 py-2 text-xs uppercase tracking-[0.12em] text-ink-mid transition-colors hover:border-ink hover:text-ink disabled:opacity-60"
          >
            {loggingOut ? 'Déconnexion…' : 'Déconnexion'}
          </button>
        </div>
      </div>
    </header>
  );
}
