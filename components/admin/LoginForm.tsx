'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { villaData } from '@/lib/content';

export function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? 'Connexion impossible.');
      }
      // Lu à la soumission plutôt qu'avec useSearchParams : ce hook forcerait un
      // rendu uniquement côté client, et le formulaire n'apparaîtrait qu'après
      // le chargement du JavaScript.
      const next = new URLSearchParams(window.location.search).get('next');
      router.replace(next && next.startsWith('/admin') ? next : '/admin');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connexion impossible.');
      setPassword('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="rounded-ui bg-cream p-8 shadow-sm">
      <div className="flex flex-col items-center text-center">
        <Image
          src={villaData.images.logo.src}
          alt=""
          width={56}
          height={56}
          className="h-14 w-14 object-contain"
        />
        <h1 className="mt-4 font-serif text-2xl text-ink">Administration</h1>
        <p className="mt-1 text-sm text-stone">{villaData.name}</p>
      </div>

      <div className="mt-8">
        <label htmlFor="password" className="field-label">
          Mot de passe
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          autoFocus
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="field-input"
        />
      </div>

      {error && (
        <p className="mt-4 rounded-ui bg-terracotta/10 px-4 py-3 text-sm text-terracotta-dark">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading || password.length === 0}
        className="btn-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-70"
      >
        {loading ? 'Connexion…' : 'Se connecter'}
      </button>
    </form>
  );
}
