import { useEffect, useRef } from 'react';

interface FloatItem {
  id: number;
  x: number;
  y: number;
  text: string;
  crit: boolean;
}

const MAX_FLOATS = 14;
const LIFETIME_MS = 900;

/**
 * Renderiza textos flutuantes "+1" via DOM puro.
 * Expõe `spawn(x, y, text, crit)` no ref para evitar re-render do React por clique.
 */
export interface FloatingTextHandle {
  spawn: (x: number, y: number, text: string, crit?: boolean) => void;
}

interface Props {
  handleRef: React.MutableRefObject<FloatingTextHandle | null>;
}

export function FloatingTextLayer({ handleRef }: Props) {
  const layerRef = useRef<HTMLDivElement | null>(null);
  const itemsRef = useRef<FloatItem[]>([]);
  const idRef = useRef(0);

  useEffect(() => {
    handleRef.current = {
      spawn(x, y, text, crit) {
        const layer = layerRef.current;
        if (!layer) return;
        // limite
        while (itemsRef.current.length >= MAX_FLOATS) {
          const oldest = itemsRef.current.shift();
          if (oldest) {
            const el = layer.querySelector(`[data-id="${oldest.id}"]`);
            if (el) el.remove();
          }
        }
        const id = ++idRef.current;
        const item: FloatItem = { id, x, y, text, crit: !!crit };
        itemsRef.current.push(item);

        const el = document.createElement('div');
        el.className = 'float-text' + (crit ? ' is-crit' : '');
        el.dataset.id = String(id);
        el.style.left = x + 'px';
        el.style.top = y + 'px';
        el.textContent = text;
        layer.appendChild(el);

        window.setTimeout(() => {
          el.remove();
          const idx = itemsRef.current.findIndex((i) => i.id === id);
          if (idx >= 0) itemsRef.current.splice(idx, 1);
        }, LIFETIME_MS);
      }
    };
    return () => {
      handleRef.current = null;
    };
  }, [handleRef]);

  return <div ref={layerRef} className="float-layer" aria-hidden />;
}
