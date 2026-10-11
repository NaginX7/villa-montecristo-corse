// Formatage inline pour le corps des articles.
//
// Le texte est stocké avec des marqueurs légers, posés par la barre d'outils
// de l'éditeur :
//   **gras**   *italique*   __souligné__   [ancre](/lien)
//
// Le rendu reconstruit des éléments React à partir de ces marqueurs. On ne
// stocke ni ne rend jamais de HTML utilisateur : aucune injection possible,
// le texte est inséré comme enfant React, donc échappé automatiquement.

import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';

// Ordre important : le gras (`**`) doit être testé avant l'italique (`*`).
const PATTERN =
  /(\*\*([\s\S]+?)\*\*)|(__([\s\S]+?)__)|(\*([\s\S]+?)\*)|(\[([^\]]+)\]\(([^)]+)\))/;

export function renderRichText(text: string, keyPrefix = 'r'): ReactNode {
  const nodes: ReactNode[] = [];
  let rest = text;
  let k = 0;

  while (rest.length > 0) {
    const m = PATTERN.exec(rest);
    if (!m) {
      nodes.push(rest);
      break;
    }
    if (m.index > 0) nodes.push(rest.slice(0, m.index));

    const key = `${keyPrefix}-${k++}`;
    if (m[1] !== undefined) {
      nodes.push(<strong key={key}>{renderRichText(m[2], key)}</strong>);
    } else if (m[3] !== undefined) {
      nodes.push(<u key={key}>{renderRichText(m[4], key)}</u>);
    } else if (m[5] !== undefined) {
      nodes.push(<em key={key}>{renderRichText(m[6], key)}</em>);
    } else if (m[7] !== undefined) {
      nodes.push(
        <Link
          key={key}
          href={m[9].trim()}
          className="text-terracotta underline underline-offset-2 transition-colors hover:text-terracotta-dark"
        >
          {renderRichText(m[8], key)}
        </Link>
      );
    }

    rest = rest.slice(m.index + m[0].length);
  }

  return <Fragment>{nodes}</Fragment>;
}

/** Retire les marqueurs pour obtenir du texte brut — utile pour les données
 *  structurées (Schema.org), qui n'acceptent pas de mise en forme. */
export function stripRichText(text: string): string {
  return text
    .replace(/\*\*([\s\S]+?)\*\*/g, '$1')
    .replace(/__([\s\S]+?)__/g, '$1')
    .replace(/\*([\s\S]+?)\*/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1');
}
