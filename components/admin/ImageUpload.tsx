'use client';

import { useRef, useState } from 'react';

/** Champ d'image : glisser-déposer, explorateur de fichiers, ou saisie manuelle
 *  d'un chemin en repli. Rend l'URL via `onChange` — le composant parent décide
 *  quoi en faire. */
export function ImageUpload({
  value,
  onChange,
  ratio = 'aspect-[16/9]',
}: {
  value: string | null;
  onChange: (url: string | null) => void;
  ratio?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manual, setManual] = useState(false);

  const upload = async (file: File) => {
    setBusy(true);
    setError(null);
    try {
      const body = new FormData();
      body.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? 'Envoi impossible.');
      onChange(data.url);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Envoi impossible.';
      setError(msg);
      // Store Blob absent : on propose immédiatement la saisie manuelle.
      if (/non configuré/i.test(msg)) setManual(true);
    } finally {
      setBusy(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) upload(file);
  };

  if (value) {
    return (
      <div className="space-y-2">
        <div className={`relative overflow-hidden rounded-ui bg-sand-dark ${ratio}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Aperçu" className="h-full w-full object-cover" />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="rounded-ui border border-ink/15 px-3 py-1.5 text-xs uppercase tracking-[0.1em] text-ink-mid transition-colors hover:border-ink hover:text-ink disabled:opacity-50"
          >
            {busy ? 'Envoi…' : 'Remplacer'}
          </button>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="rounded-ui border border-terracotta/40 px-3 py-1.5 text-xs uppercase tracking-[0.1em] text-terracotta-dark transition-colors hover:bg-terracotta/10"
          >
            Retirer
          </button>
        </div>
        {error && <p className="text-xs text-terracotta-dark">{error}</p>}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) upload(f);
            e.target.value = '';
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
        }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-ui border border-dashed px-6 py-8 text-center transition-colors ${
          dragging
            ? 'border-terracotta bg-terracotta/5'
            : 'border-ink/25 bg-sand/40 hover:border-terracotta/60'
        }`}
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-terracotta/70"
          aria-hidden
        >
          <path d="M12 16V4m0 0 4 4m-4-4L8 8" />
          <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
        </svg>
        <p className="text-sm text-ink-mid">
          {busy ? 'Envoi en cours…' : 'Glissez une image ici, ou cliquez pour parcourir'}
        </p>
        <p className="text-xs text-stone">JPG, PNG, WebP — 8 Mo maximum</p>
      </div>

      {error && <p className="text-xs text-terracotta-dark">{error}</p>}

      <button
        type="button"
        onClick={() => setManual((m) => !m)}
        className="text-xs text-stone underline underline-offset-2 hover:text-ink-mid"
      >
        {manual ? 'Masquer la saisie manuelle' : 'Saisir un chemin manuellement'}
      </button>

      {manual && (
        <input
          type="text"
          defaultValue=""
          onBlur={(e) => {
            const v = e.target.value.trim();
            if (v) onChange(v);
          }}
          placeholder="/images/piscine-villa-exterieur.jpg ou une URL https://…"
          className="field-input font-mono text-sm"
        />
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) upload(f);
          e.target.value = '';
        }}
      />
    </div>
  );
}
