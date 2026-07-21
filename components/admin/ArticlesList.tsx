'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { formatArticleDate, readingMinutes, type Article } from '@/lib/blog';

function StatusBadge({ status }: { status: Article['status'] }) {
  const style =
    status === 'published'
      ? 'bg-maquis/15 text-maquis'
      : 'bg-terracotta/15 text-terracotta-dark';
  return (
    <span
      className={`rounded-ui px-2.5 py-1 text-[0.7rem] font-medium uppercase tracking-[0.1em] ${style}`}
    >
      {status === 'published' ? 'Publié' : 'Brouillon'}
    </span>
  );
}

export function ArticlesList({ articles }: { articles: Article[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const published = articles.filter((a) => a.status === 'published').length;
  const drafts = articles.length - published;

  const create = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/articles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Nouvel article' }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? 'Création impossible.');
      router.push(`/admin/articles/${body.article.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Création impossible.');
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-terracotta">Backoffice</p>
          <h1 className="mt-3 font-serif text-4xl text-ink">Articles</h1>
          <p className="mt-2 text-ink-mid">
            {articles.length === 0
              ? 'Aucun article pour le moment.'
              : `${published} publié${published > 1 ? 's' : ''} · ${drafts} brouillon${
                  drafts > 1 ? 's' : ''
                }`}
          </p>
        </div>

        <button
          type="button"
          onClick={create}
          disabled={busy}
          className="btn-primary disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? 'Création…' : 'Nouvel article'}
        </button>
      </div>

      {error && (
        <p className="rounded-ui bg-terracotta/10 px-4 py-3 text-sm text-terracotta-dark">
          {error}
        </p>
      )}

      {articles.length === 0 ? (
        <p className="rounded-ui bg-sand px-5 py-4 text-sm text-ink-mid">
          Créez un premier article : il partira en brouillon, invisible du site et des
          moteurs de recherche tant que vous ne l’aurez pas publié.
        </p>
      ) : (
        <div className="overflow-hidden rounded-ui bg-cream">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-ink/10 text-xs uppercase tracking-[0.1em] text-stone">
                <th className="px-5 py-3.5 font-medium">Titre</th>
                <th className="px-5 py-3.5 font-medium">Statut</th>
                <th className="hidden px-5 py-3.5 font-medium sm:table-cell">Créé le</th>
                <th className="hidden px-5 py-3.5 font-medium md:table-cell">Publié le</th>
              </tr>
            </thead>
            <tbody>
              {articles.map((a) => (
                <tr
                  key={a.id}
                  className="border-b border-ink/10 transition-colors last:border-0 hover:bg-sand/60"
                >
                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/articles/${a.id}`}
                      className="font-medium text-ink hover:text-terracotta"
                    >
                      {a.title || 'Sans titre'}
                    </Link>
                    <p className="mt-0.5 text-xs text-stone">
                      {a.category} · {readingMinutes(a.blocks)} min ·{' '}
                      {a.blocks.length} bloc{a.blocks.length > 1 ? 's' : ''}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={a.status} />
                  </td>
                  <td className="hidden px-5 py-4 text-sm text-ink-mid sm:table-cell">
                    {formatArticleDate(a.createdAt)}
                  </td>
                  <td className="hidden px-5 py-4 text-sm text-ink-mid md:table-cell">
                    {a.publishedAt ? (
                      formatArticleDate(a.publishedAt)
                    ) : (
                      <span className="text-stone">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
