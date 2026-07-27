// Import Markdown → structure d'article en blocs.
//
// Le parseur est volontairement simple et tolérant : il transforme un document
// Markdown courant en nos blocs (titre, paragraphe, liste, image). Ce qui n'a
// pas d'équivalent (tableaux, code, liens) est ramené au texte le plus proche
// plutôt que d'échouer. L'éditeur laisse ensuite tout relire avant publication.

import type { Block } from './blog';

export type ParsedArticle = {
  title?: string;
  excerpt?: string;
  metaDescription?: string;
  category?: string;
  cover?: { src: string | null; alt: string; caption: string };
  blocks: Block[];
  /** Images dont l'URL externe a été écartée (à réimporter via l'upload). */
  droppedImages: number;
};

/** Convertit le formatage inline Markdown vers nos marqueurs.
 *  Markdown : `**gras**`, `*italique*`, `__gras__`, `_italique_`.
 *  Chez nous : `**gras**`, `*italique*`. Le souligné n'existe pas en Markdown. */
function normalizeInline(text: string): string {
  return (
    text
      // Images inline : on ne garde que le texte alternatif.
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
      // Liens : on garde le libellé (pas de lien inline dans notre modèle).
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      // Gras Markdown en `__` → notre `**` (sinon interprété comme souligné).
      .replace(/__([^_]+?)__/g, '**$1**')
      // Italique Markdown en `_` → notre `*`.
      .replace(/(^|[^_])_([^_]+?)_([^_]|$)/g, '$1*$2*$3')
      // Code inline : on retire les accents graves.
      .replace(/`([^`]+)`/g, '$1')
      .trim()
  );
}

/** Retire tout formatage inline : les titres sont du texte brut chez nous. */
function stripInline(text: string): string {
  return normalizeInline(text)
    .replace(/\*\*([\s\S]+?)\*\*/g, '$1')
    .replace(/\*([\s\S]+?)\*/g, '$1')
    .trim();
}

/** N'accepte une image que si son URL est sûre pour next/image : chemin local,
 *  Unsplash ou Vercel Blob. Une URL externe inconnue ferait planter le rendu,
 *  on la remplace donc par un emplacement à remplir. */
function safeImageSrc(url: string): string | null {
  const u = url.trim();
  if (!u) return null;
  if (u.startsWith('/')) return u;
  try {
    const parsed = new URL(u);
    if (
      parsed.hostname === 'images.unsplash.com' ||
      parsed.hostname.endsWith('.public.blob.vercel-storage.com')
    ) {
      return u;
    }
  } catch {
    /* URL invalide */
  }
  return null;
}

function parseFrontmatter(lines: string[]): {
  meta: Record<string, string>;
  bodyStart: number;
} {
  const meta: Record<string, string> = {};
  if (lines[0]?.trim() !== '---') return { meta, bodyStart: 0 };

  let i = 1;
  while (i < lines.length && lines[i].trim() !== '---') {
    const m = lines[i].match(/^([A-Za-z_][\w-]*)\s*:\s*(.*)$/);
    if (m) {
      // Retire d'éventuels guillemets autour de la valeur.
      meta[m[1].toLowerCase()] = m[2].trim().replace(/^["']|["']$/g, '');
    }
    i++;
  }
  return { meta, bodyStart: i < lines.length ? i + 1 : lines.length };
}

export function parseMarkdown(source: string): ParsedArticle {
  const lines = source.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const { meta, bodyStart } = parseFrontmatter(lines);

  const blocks: Block[] = [];
  let title = meta.title || meta.titre || undefined;
  let droppedImages = 0;

  let para: string[] = [];
  let list: string[] = [];
  let inCode = false;

  const flushPara = () => {
    if (para.length) {
      const text = normalizeInline(para.join(' '));
      if (text) blocks.push({ type: 'p', text });
      para = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      const items = list.map(normalizeInline).filter(Boolean);
      if (items.length) blocks.push({ type: 'list', items });
      list = [];
    }
  };
  const flushAll = () => {
    flushPara();
    flushList();
  };

  for (let i = bodyStart; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trim();

    // Blocs de code : on ignore le fencing, le contenu devient un paragraphe.
    if (line.startsWith('```')) {
      inCode = !inCode;
      if (!inCode) flushPara();
      continue;
    }
    if (inCode) {
      para.push(raw);
      continue;
    }

    if (line === '') {
      flushAll();
      continue;
    }

    // Titre ATX (# … ######)
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      flushAll();
      const level = heading[1].length;
      const text = stripInline(heading[2]);
      if (level === 1 && !title) {
        title = text; // le premier H1 devient le titre de l'article
      } else if (text) {
        blocks.push({ type: 'heading', text });
      }
      continue;
    }

    // Filet horizontal (--- *** ___) : séparateur, sans équivalent → ignoré.
    if (/^([-*_])\1{2,}$/.test(line)) {
      flushAll();
      continue;
    }

    // Image seule sur sa ligne : ![alt](src "légende")
    const image = line.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/);
    if (image) {
      flushAll();
      const src = safeImageSrc(image[2]);
      if (src === null && image[2].trim()) droppedImages++;
      blocks.push({ type: 'image', src, alt: image[1] || '', caption: image[3] || '' });
      continue;
    }

    // Élément de liste (- * + ou 1.)
    const bullet = line.match(/^[-*+]\s+(.*)$/);
    const ordered = line.match(/^\d+\.\s+(.*)$/);
    if (bullet || ordered) {
      flushPara();
      list.push((bullet ?? ordered)![1]);
      continue;
    }

    // Citation : ramenée à du texte.
    const quote = line.match(/^>\s?(.*)$/);
    if (quote) {
      flushList();
      para.push(quote[1]);
      continue;
    }

    // Par défaut : ligne de paragraphe.
    flushList();
    para.push(line);
  }

  flushAll();

  const cover =
    meta.cover || meta.image
      ? {
          src: safeImageSrc(meta.cover || meta.image),
          alt: meta.coveralt || meta.alt || '',
          caption: meta.covercaption || meta.legende || '',
        }
      : undefined;

  return {
    title,
    excerpt: meta.excerpt || meta.accroche || undefined,
    metaDescription: meta.metadescription || meta.description || undefined,
    category: meta.category || meta.categorie || undefined,
    cover,
    blocks,
    droppedImages,
  };
}
