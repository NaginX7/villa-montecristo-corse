'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  BLOCK_LABELS,
  emptyBlock,
  formatArticleDate,
  readingMinutes,
  type Article,
  type Block,
} from '@/lib/blog';
import { ImageUpload } from './ImageUpload';

const BLOCK_TYPES: Block['type'][] = ['heading', 'p', 'list', 'image'];

/** Zone de saisie qui grandit avec le texte : on voit tout son bloc sans
 *  avoir à faire défiler un petit cadre. */
function AutoTextarea({
  value,
  onChange,
  placeholder,
  rows = 2,
  className = '',
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  rows?: number;
  className?: string;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => {
        onChange(e.target.value);
        e.target.style.height = 'auto';
        e.target.style.height = `${e.target.scrollHeight}px`;
      }}
      rows={rows}
      placeholder={placeholder}
      className={`w-full resize-none rounded-ui border border-ink/15 bg-cream px-4 py-3 text-ink outline-none transition-colors placeholder:text-stone/60 focus:border-terracotta ${className}`}
    />
  );
}

export function ArticleEditor({ article }: { article: Article }) {
  const router = useRouter();

  const [title, setTitle] = useState(article.title);
  const [slug, setSlug] = useState(article.slug);
  const [excerpt, setExcerpt] = useState(article.excerpt);
  const [metaDescription, setMetaDescription] = useState(article.metaDescription);
  const [category, setCategory] = useState(article.category);
  const [coverSrc, setCoverSrc] = useState<string | null>(article.cover.src);
  const [coverAlt, setCoverAlt] = useState(article.cover.alt);
  const [coverCaption, setCoverCaption] = useState(article.cover.caption);
  const [status, setStatus] = useState(article.status);
  const [blocks, setBlocks] = useState<Block[]>(article.blocks);

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const patch = (i: number, next: Block) =>
    setBlocks((bs) => bs.map((b, k) => (k === i ? next : b)));

  const add = (type: Block['type']) => setBlocks((bs) => [...bs, emptyBlock(type)]);

  const remove = (i: number) => setBlocks((bs) => bs.filter((_, k) => k !== i));

  const move = (i: number, dir: -1 | 1) =>
    setBlocks((bs) => {
      const j = i + dir;
      if (j < 0 || j >= bs.length) return bs;
      const copy = [...bs];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });

  const save = async (nextStatus?: Article['status']) => {
    const finalStatus = nextStatus ?? status;
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/articles', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: article.id,
          title,
          slug,
          excerpt,
          metaDescription,
          category,
          coverSrc,
          coverAlt,
          coverCaption,
          status: finalStatus,
          blocks,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? 'Enregistrement impossible.');

      // Le serveur peut avoir corrigé le slug pour le rendre unique.
      if (body.article?.slug) setSlug(body.article.slug);
      setStatus(finalStatus);
      setMessage({
        ok: true,
        text:
          finalStatus === 'published'
            ? 'Article enregistré et publié.'
            : 'Article enregistré en brouillon.',
      });
      router.refresh();
    } catch (err) {
      setMessage({
        ok: false,
        text: err instanceof Error ? err.message : 'Enregistrement impossible.',
      });
    } finally {
      setBusy(false);
    }
  };

  const destroy = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/articles', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: article.id }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? 'Suppression impossible.');
      router.push('/admin/articles');
    } catch (err) {
      setMessage({
        ok: false,
        text: err instanceof Error ? err.message : 'Suppression impossible.',
      });
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/articles"
            className="eyebrow text-terracotta hover:underline"
          >
            ← Articles
          </Link>
          <h1 className="mt-3 font-serif text-4xl text-ink">
            {title || 'Sans titre'}
          </h1>
          <p className="mt-2 text-sm text-stone">
            {status === 'published' ? 'Publié' : 'Brouillon'} ·{' '}
            {readingMinutes(blocks)} min de lecture · créé le{' '}
            {formatArticleDate(article.createdAt)}
            {article.publishedAt
              ? ` · publié le ${formatArticleDate(article.publishedAt)}`
              : ''}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={`/blog/${slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-ui border border-ink/15 px-4 py-2 text-xs uppercase tracking-[0.1em] text-ink-mid transition-colors hover:border-ink hover:text-ink"
          >
            Aperçu
          </a>
          <button
            type="button"
            disabled={busy}
            onClick={() => save('draft')}
            className="rounded-ui border border-ink/15 px-4 py-2 text-xs uppercase tracking-[0.1em] text-ink-mid transition-colors hover:border-ink hover:text-ink disabled:opacity-50"
          >
            {status === 'published' ? 'Dépublier' : 'Enregistrer'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => save('published')}
            className="rounded-ui bg-maquis px-4 py-2 text-xs uppercase tracking-[0.1em] text-cream transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {busy ? 'Enregistrement…' : 'Publier'}
          </button>
        </div>
      </div>

      {message && (
        <p
          className={`rounded-ui px-4 py-3 text-sm ${
            message.ok
              ? 'bg-maquis/10 text-maquis'
              : 'bg-terracotta/10 text-terracotta-dark'
          }`}
        >
          {message.text}
        </p>
      )}

      {/* Informations générales */}
      <section className="rounded-ui bg-cream p-6 sm:p-8">
        <h2 className="font-serif text-2xl text-ink">Informations</h2>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="a-title">
              Titre de l’article
            </label>
            <input
              id="a-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="field-input"
              placeholder="Les plus belles plages de la Costa Verde"
            />
          </div>

          <div>
            <label className="field-label" htmlFor="a-slug">
              Adresse de la page
            </label>
            <input
              id="a-slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="field-input font-mono text-sm"
              placeholder="plages-costa-verde"
            />
            <p className="mt-1.5 text-xs text-stone">/blog/{slug || '…'}</p>
          </div>

          <div>
            <label className="field-label" htmlFor="a-cat">
              Catégorie
            </label>
            <input
              id="a-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="field-input"
              placeholder="Guide"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="a-excerpt">
              Accroche
            </label>
            <AutoTextarea
              value={excerpt}
              onChange={setExcerpt}
              rows={2}
              placeholder="Résumé affiché en tête d’article et sur la liste du blog."
            />
          </div>

          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="a-meta">
              Meta description (SEO)
            </label>
            <AutoTextarea
              value={metaDescription}
              onChange={setMetaDescription}
              rows={2}
              placeholder="Texte affiché sous le titre dans les résultats Google. Idéalement 150 à 160 caractères."
            />
            <p className="mt-1.5 text-xs text-stone">
              {metaDescription.trim().length > 0 ? (
                <>
                  {metaDescription.trim().length} caractère
                  {metaDescription.trim().length > 1 ? 's' : ''}
                  {metaDescription.trim().length > 160 &&
                    ' — Google tronquera au-delà de ~160.'}
                </>
              ) : (
                'Vide, Google utilisera l’accroche ci-dessus.'
              )}
            </p>
          </div>

          <div className="sm:col-span-2">
            <label className="field-label">Image de couverture</label>
            <ImageUpload value={coverSrc} onChange={setCoverSrc} ratio="aspect-[21/9]" />
          </div>

          <div>
            <label className="field-label" htmlFor="a-coveralt">
              Description de l’image (SEO)
            </label>
            <input
              id="a-coveralt"
              value={coverAlt}
              onChange={(e) => setCoverAlt(e.target.value)}
              className="field-input"
              placeholder="Ce que montre la photo"
            />
          </div>

          <div>
            <label className="field-label" htmlFor="a-covercap">
              Légende de la couverture
            </label>
            <input
              id="a-covercap"
              value={coverCaption}
              onChange={(e) => setCoverCaption(e.target.value)}
              className="field-input"
              placeholder="Affichée sous l’image (facultatif)"
            />
          </div>
        </div>
      </section>

      {/* Contenu en blocs */}
      <section className="rounded-ui bg-cream p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl text-ink">Contenu</h2>
          <p className="text-sm text-stone">
            {blocks.length} bloc{blocks.length > 1 ? 's' : ''}
          </p>
        </div>
        <p className="mt-1 text-sm text-stone">
          Les blocs « Titre » composent automatiquement le sommaire de l’article.
        </p>

        <div className="mt-6 space-y-4">
          {blocks.map((block, i) => (
            <div key={i} className="rounded-ui border border-ink/10 bg-sand/50 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="eyebrow text-terracotta">
                  {BLOCK_LABELS[block.type]}
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                    aria-label="Monter le bloc"
                    className="rounded-ui px-2 py-1 text-ink-mid transition-colors hover:bg-ink/5 disabled:opacity-30"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => move(i, 1)}
                    disabled={i === blocks.length - 1}
                    aria-label="Descendre le bloc"
                    className="rounded-ui px-2 py-1 text-ink-mid transition-colors hover:bg-ink/5 disabled:opacity-30"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(i)}
                    aria-label="Supprimer le bloc"
                    className="rounded-ui px-2 py-1 text-terracotta-dark transition-colors hover:bg-terracotta/10"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {block.type === 'heading' && (
                <AutoTextarea
                  value={block.text}
                  onChange={(text) => patch(i, { type: 'heading', text })}
                  rows={1}
                  placeholder="Titre de section"
                  className="font-serif text-xl"
                />
              )}

              {block.type === 'p' && (
                <AutoTextarea
                  value={block.text}
                  onChange={(text) => patch(i, { type: 'p', text })}
                  rows={4}
                  placeholder="Écrivez votre paragraphe…"
                />
              )}

              {block.type === 'list' && (
                <>
                  <AutoTextarea
                    value={block.items.join('\n')}
                    onChange={(v) =>
                      patch(i, { type: 'list', items: v.split('\n') })
                    }
                    rows={4}
                    placeholder={'Un point par ligne\nUn deuxième point'}
                  />
                  <p className="mt-1.5 text-xs text-stone">Une puce par ligne.</p>
                </>
              )}

              {block.type === 'image' && (
                <div className="space-y-3">
                  <ImageUpload
                    value={block.src}
                    onChange={(src) => patch(i, { ...block, src })}
                  />
                  <input
                    value={block.alt}
                    onChange={(e) => patch(i, { ...block, alt: e.target.value })}
                    className="field-input"
                    placeholder="Description de l’image (pour Google et les lecteurs d’écran)"
                  />
                  <input
                    value={block.caption ?? ''}
                    onChange={(e) => patch(i, { ...block, caption: e.target.value })}
                    className="field-input"
                    placeholder="Légende affichée sous l’image (facultatif)"
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-2 border-t border-ink/10 pt-6">
          <span className="self-center text-sm text-stone">Ajouter un bloc :</span>
          {BLOCK_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => add(type)}
              className="rounded-ui border border-ink/15 px-4 py-2 text-xs uppercase tracking-[0.1em] text-ink-mid transition-colors hover:border-terracotta hover:text-terracotta"
            >
              + {BLOCK_LABELS[type]}
            </button>
          ))}
        </div>
      </section>

      {/* Suppression */}
      <section className="rounded-ui border border-ink/10 p-6">
        {status === 'published' ? (
          <p className="text-sm text-stone">
            Cet article est en ligne. Dépubliez-le pour pouvoir le supprimer.
          </p>
        ) : confirmDelete ? (
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm text-terracotta-dark">
              Supprimer définitivement cet article ?
            </span>
            <button
              type="button"
              disabled={busy}
              onClick={destroy}
              className="rounded-ui bg-terracotta-dark px-4 py-2 text-xs uppercase tracking-[0.1em] text-cream disabled:opacity-50"
            >
              Oui, supprimer
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="rounded-ui border border-ink/15 px-4 py-2 text-xs uppercase tracking-[0.1em] text-ink-mid"
            >
              Non
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="rounded-ui border border-terracotta/40 px-4 py-2 text-xs uppercase tracking-[0.1em] text-terracotta-dark transition-colors hover:bg-terracotta/10"
          >
            Supprimer l’article
          </button>
        )}
      </section>
    </div>
  );
}
