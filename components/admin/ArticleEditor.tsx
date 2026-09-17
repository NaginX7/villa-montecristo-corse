'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import {
  BLOCK_LABELS,
  emptyBlock,
  formatArticleDate,
  readingMinutes,
  type Article,
  type Block,
  type FaqItem,
} from '@/lib/blog';
import { ImageUpload } from './ImageUpload';

const BLOCK_TYPES: Block['type'][] = ['heading', 'p', 'list', 'faq', 'image'];

/** Champ de texte avec barre d'outils gras / italique / souligné. La mise en
 *  forme est stockée en marqueurs (`**`, `*`, `__`) : rien de visuel ici, mais
 *  la sélection est entourée des bons marqueurs. */
function RichTextArea({
  value,
  onChange,
  placeholder,
  rows = 4,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  rows?: number;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  const wrap = (marker: string) => {
    const ta = ref.current;
    if (!ta) return;
    const s = ta.selectionStart;
    const e = ta.selectionEnd;
    const sel = value.slice(s, e);
    const next = value.slice(0, s) + marker + sel + marker + value.slice(e);
    onChange(next);
    // Replace la sélection à l'intérieur des marqueurs après le rendu.
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(s + marker.length, e + marker.length);
    });
  };

  // Transforme la sélection en lien `[ancre](/lien)`. Demande l'URL via une
  // invite plutôt qu'un champ dédié : c'est un geste rare dans un article, pas
  // de quoi justifier un contrôle supplémentaire à côté de B / I / S.
  const wrapLink = () => {
    const ta = ref.current;
    if (!ta) return;
    const s = ta.selectionStart;
    const e = ta.selectionEnd;
    const sel = value.slice(s, e);
    if (!sel.trim()) {
      window.alert('Sélectionnez d’abord le texte qui servira d’ancre au lien.');
      return;
    }
    const href = window.prompt(
      'Lien vers (ex. /blog/mon-article ou /villa-corse-grande-capacite) :',
      '/blog/'
    );
    if (!href || !href.trim()) return;
    const markup = `[${sel}](${href.trim()})`;
    const next = value.slice(0, s) + markup + value.slice(e);
    onChange(next);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(s + markup.length, s + markup.length);
    });
  };

  const tools: { label: string; marker: string; className: string; title: string }[] = [
    { label: 'B', marker: '**', className: 'font-bold', title: 'Gras' },
    { label: 'I', marker: '*', className: 'italic', title: 'Italique' },
    { label: 'S', marker: '__', className: 'underline', title: 'Souligné' },
  ];

  return (
    <div>
      <div className="mb-1.5 flex gap-1">
        {tools.map((t) => (
          <button
            key={t.marker}
            type="button"
            title={t.title}
            onClick={() => wrap(t.marker)}
            className={`h-7 w-7 rounded-ui border border-ink/15 text-sm text-ink-mid transition-colors hover:border-terracotta hover:text-terracotta ${t.className}`}
          >
            {t.label}
          </button>
        ))}
        <button
          type="button"
          title="Lien"
          onClick={wrapLink}
          className="h-7 w-7 rounded-ui border border-ink/15 text-sm text-ink-mid underline underline-offset-2 transition-colors hover:border-terracotta hover:text-terracotta"
        >
          L
        </button>
      </div>
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          e.target.style.height = 'auto';
          e.target.style.height = `${e.target.scrollHeight}px`;
        }}
        rows={rows}
        placeholder={placeholder}
        className="w-full resize-none rounded-ui border border-ink/15 bg-cream px-4 py-3 text-ink outline-none transition-colors placeholder:text-stone/60 focus:border-terracotta"
      />
    </div>
  );
}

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
  const importRef = useRef<HTMLInputElement>(null);

  const importMarkdown = async (file: File) => {
    setMessage(null);
    // L'import remplace tout le contenu : on confirme si l'article n'est pas vierge.
    const hasContent = blocks.length > 0 || excerpt.trim() || coverSrc;
    if (hasContent && !window.confirm('Remplacer le contenu actuel par le fichier Markdown ?')) {
      return;
    }
    try {
      const { parseMarkdown } = await import('@/lib/markdown');
      const parsed = parseMarkdown(await file.text());

      if (parsed.blocks.length === 0 && !parsed.title) {
        setMessage({ ok: false, text: 'Ce fichier ne contient aucun contenu exploitable.' });
        return;
      }

      if (parsed.title) setTitle(parsed.title);
      if (parsed.excerpt) setExcerpt(parsed.excerpt);
      if (parsed.metaDescription) setMetaDescription(parsed.metaDescription);
      if (parsed.category) setCategory(parsed.category);
      if (parsed.cover) {
        setCoverSrc(parsed.cover.src);
        if (parsed.cover.alt) setCoverAlt(parsed.cover.alt);
        if (parsed.cover.caption) setCoverCaption(parsed.cover.caption);
      }
      setBlocks(parsed.blocks);

      const notes: string[] = [`${parsed.blocks.length} blocs générés`];
      if (parsed.droppedImages > 0) {
        notes.push(
          `${parsed.droppedImages} image${parsed.droppedImages > 1 ? 's' : ''} externe${
            parsed.droppedImages > 1 ? 's' : ''
          } à réimporter`
        );
      }
      setMessage({
        ok: true,
        text: `Markdown importé (${notes.join(', ')}). Relisez, puis enregistrez.`,
      });
    } catch {
      setMessage({ ok: false, text: 'Lecture du fichier impossible.' });
    }
  };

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
      {/* Import Markdown : génère tout l'article à partir d'un fichier .md. */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-ui border border-dashed border-terracotta/40 bg-terracotta/5 px-5 py-4">
        <div>
          <p className="text-sm font-medium text-ink">Importer un fichier Markdown</p>
          <p className="mt-0.5 text-xs text-stone">
            Génère titre, sections, listes et images d’un coup. Remplace le contenu actuel.
          </p>
        </div>
        <button
          type="button"
          onClick={() => importRef.current?.click()}
          className="btn-primary whitespace-nowrap px-6 py-2.5 text-xs"
        >
          Choisir un .md
        </button>
        <input
          ref={importRef}
          type="file"
          accept=".md,.markdown,.mdown,text/markdown,text/plain"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) importMarkdown(f);
            e.target.value = '';
          }}
        />
      </div>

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
          Les blocs « Titre » composent automatiquement le sommaire. Dans un texte,
          sélectionnez un mot puis <strong className="font-semibold">B</strong> /{' '}
          <em className="italic">I</em> / <u>S</u> pour le mettre en gras, italique ou
          souligné, ou <u>L</u> pour en faire un lien. La FAQ apparaît en résultat
          enrichi sur Google.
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
                <RichTextArea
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

              {block.type === 'faq' && (
                <div className="space-y-4">
                  <div>
                    <label className="field-label">Titre de la section</label>
                    <input
                      value={block.title}
                      onChange={(e) =>
                        patch(i, { ...block, title: e.target.value })
                      }
                      className="field-input"
                      placeholder="Questions fréquentes"
                    />
                    <p className="mt-1.5 text-xs text-stone">
                      Laissé vide, « Questions fréquentes » s’affiche par défaut.
                    </p>
                  </div>
                  {block.items.map((item, qi) => (
                    <div
                      key={qi}
                      className="rounded-ui border border-ink/10 bg-cream p-4"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-medium uppercase tracking-[0.1em] text-stone">
                          Question {qi + 1}
                        </span>
                        {block.items.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              patch(i, {
                                ...block,
                                items: block.items.filter((_, k) => k !== qi),
                              })
                            }
                            aria-label="Supprimer la question"
                            className="rounded-ui px-2 py-1 text-terracotta-dark transition-colors hover:bg-terracotta/10"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                      <input
                        value={item.q}
                        onChange={(e) => {
                          const items = [...block.items];
                          items[qi] = { ...items[qi], q: e.target.value };
                          patch(i, { ...block, items });
                        }}
                        className="field-input"
                        placeholder="La question, telle qu’un voyageur la poserait"
                      />
                      <div className="mt-2">
                        <RichTextArea
                          value={item.a}
                          onChange={(a) => {
                            const items = [...block.items];
                            items[qi] = { ...items[qi], a };
                            patch(i, { ...block, items });
                          }}
                          rows={3}
                          placeholder="La réponse…"
                        />
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      patch(i, {
                        ...block,
                        items: [...block.items, { q: '', a: '' } as FaqItem],
                      })
                    }
                    className="rounded-ui border border-ink/15 px-4 py-2 text-xs uppercase tracking-[0.1em] text-ink-mid transition-colors hover:border-terracotta hover:text-terracotta"
                  >
                    + Ajouter une question
                  </button>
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
