'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { villaData } from '@/lib/content';
import type { VillaImage } from '@/lib/content';

// Réservoir de toutes les photos de la villa : hero puis galerie, dédupliquées
// par chemin de fichier (plusieurs entrées pointent vers la même image). On
// obtient les 14 photos distinctes que les 3 emplacements vont parcourir.
const POOL: VillaImage[] = (() => {
  const seen = new Set<string>();
  return [...villaData.images.hero, ...villaData.images.gallery].filter((img) => {
    if (seen.has(img.src)) return false;
    seen.add(img.src);
    return true;
  });
})();

type Trio = [number, number, number];

/** Les 3 photos de la colonne droite du hero, en rotation.
 *
 *  Chaque emplacement change à un intervalle *irrégulier* (délai aléatoire,
 *  distinct par emplacement) et affiche la photo suivante du réservoir, en
 *  boucle : au fil du temps, les 14 photos défilent toutes. Un pointeur commun
 *  garantit ce parcours progressif ; on saute toute photo déjà visible dans un
 *  autre emplacement, pour ne jamais afficher deux fois la même simultanément.
 *
 *  `prefers-reduced-motion` fige la rotation sur les 3 premières photos. */
export function HeroPhotos() {
  const [idx, setIdx] = useState<Trio>([0, 1, 2]);
  // Refs pour lire l'état courant depuis les minuteries sans dépendances stale.
  const idxRef = useRef<Trio>(idx);
  idxRef.current = idx;
  // Prochaine photo à révéler dans le réservoir (avance en boucle).
  const nextRef = useRef(3 % POOL.length);

  useEffect(() => {
    // Pas assez de photos pour tourner, ou l'utilisateur préfère le calme.
    if (POOL.length <= 3) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timers: ReturnType<typeof setTimeout>[] = [];

    const advance = (slot: number) => {
      const current = idxRef.current;
      const used = new Set(current);
      // Avance le pointeur commun jusqu'à une photo non affichée ailleurs.
      let p = nextRef.current;
      let guard = 0;
      while (used.has(p) && guard < POOL.length) {
        p = (p + 1) % POOL.length;
        guard += 1;
      }
      nextRef.current = (p + 1) % POOL.length;
      const next = [...current] as Trio;
      next[slot] = p;
      idxRef.current = next;
      setIdx(next);
    };

    // Chaque emplacement se replanifie lui-même avec un nouveau délai aléatoire :
    // les changements restent désynchronisés et irréguliers dans le temps.
    const schedule = (slot: number, first: boolean) => {
      const delay = first
        ? 2000 + slot * 1400 + Math.random() * 1600 // départ étalé
        : 2800 + Math.random() * 4200; // 2,8 s – 7 s
      timers[slot] = setTimeout(() => {
        advance(slot);
        schedule(slot, false);
      }, delay);
    };

    [0, 1, 2].forEach((slot) => schedule(slot, true));
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="grid flex-1 grid-cols-2 grid-rows-2 gap-3">
      <Slot
        img={POOL[idx[0]]}
        className="col-span-2 row-span-1 min-h-[200px]"
        sizes="(max-width: 1024px) 100vw, min(50vw, 960px)"
        canPrioritize
      />
      <Slot
        img={POOL[idx[1]]}
        className="min-h-[160px]"
        sizes="(max-width: 1024px) 50vw, min(25vw, 480px)"
      />
      <Slot
        img={POOL[idx[2]]}
        className="min-h-[160px]"
        sizes="(max-width: 1024px) 50vw, min(25vw, 480px)"
      />
    </div>
  );
}

/** Un emplacement photo à deux calques fixes qui s'échangent en fondu.
 *
 *  Deux calques superposés suffisent : à chaque changement, la nouvelle photo
 *  est posée sur le calque *masqué*, puis on inverse l'opacité — l'un apparaît
 *  pendant que l'autre s'efface. Le nombre d'`<img>` reste constant (2), sans
 *  accumulation, quelle que soit la durée de la rotation. */
function Slot({
  img,
  className,
  sizes,
  canPrioritize = false,
}: {
  img: VillaImage;
  className: string;
  sizes: string;
  canPrioritize?: boolean;
}) {
  const [layerA, setLayerA] = useState<VillaImage>(img);
  const [layerB, setLayerB] = useState<VillaImage>(img);
  const [showB, setShowB] = useState(false);
  const showBRef = useRef(false);
  const prevSrc = useRef(img.src);
  const firstRef = useRef(true);

  // `priority` (préchargement) seulement sur la toute première image affichée
  // — candidate au LCP. Les suivantes se chargent à la demande.
  const priorityA = canPrioritize && firstRef.current;
  useEffect(() => {
    firstRef.current = false;
  }, []);

  // À chaque nouvelle photo : on la charge sur le calque caché, puis on bascule.
  useEffect(() => {
    if (img.src === prevSrc.current) return;
    prevSrc.current = img.src;
    if (showBRef.current) {
      setLayerA(img);
      showBRef.current = false;
      setShowB(false);
    } else {
      setLayerB(img);
      showBRef.current = true;
      setShowB(true);
    }
  }, [img]);

  return (
    <div className={`group relative overflow-hidden rounded-ui ${className}`}>
      <div
        className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
          showB ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <Image
          src={layerA.src}
          alt={showB ? '' : layerA.alt}
          aria-hidden={showB}
          fill
          priority={priorityA}
          sizes={sizes}
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
      </div>
      <div
        className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
          showB ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <Image
          src={layerB.src}
          alt={showB ? layerB.alt : ''}
          aria-hidden={!showB}
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
      </div>
    </div>
  );
}
