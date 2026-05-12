import { memo, useCallback, useRef } from 'react';
import type { FloatingTextHandle } from './FloatingText';
import type { ClickResult } from '../systems/economy';
import { getBookStage } from '../systems/progression';
import { formatNumber } from '../utils/format';

interface Props {
  totalFragments: number;
  onClick: () => ClickResult;
  floatRef: React.MutableRefObject<FloatingTextHandle | null>;
}

/**
 * "Livro do Vazio". SVG leve com círculo de invocação, runas, olho e aura.
 * O click handler manipula apenas DOM (refs + classes) — sem re-render do React.
 */
function CosmicBookBase({ totalFragments, onClick, floatRef }: Props) {
  const stage = getBookStage(totalFragments);
  const bookRef = useRef<HTMLDivElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      const result = onClick();

      // Punch + tremor curto via classes
      const el = bookRef.current;
      if (el) {
        el.classList.remove('is-clicked', 'is-crit');
        void el.offsetWidth; // reflow para reiniciar a animação
        el.classList.add('is-clicked');
        if (result.crit) el.classList.add('is-crit');
      }

      // Ripple no wrapper (anel arcano expandindo)
      const wrap = wrapperRef.current;
      if (wrap) {
        const ripple = document.createElement('div');
        ripple.className = 'book-ripple' + (result.crit ? ' is-crit' : '');
        wrap.appendChild(ripple);
        window.setTimeout(() => ripple.remove(), 700);

        // Mini partículas: 4 (normal) ou 8 (crit). Sem re-render.
        const count = result.crit ? 8 : 4;
        for (let i = 0; i < count; i++) {
          const p = document.createElement('span');
          p.className = 'book-spark' + (result.crit ? ' is-crit' : '');
          const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
          const dist = (result.crit ? 90 : 60) + Math.random() * 30;
          p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
          p.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
          wrap.appendChild(p);
          window.setTimeout(() => p.remove(), 650);
        }
      }

      // Floating text
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const px = e.clientX - rect.left + (Math.random() * 30 - 15);
      const py = e.clientY - rect.top - 10;
      const text = (result.crit ? '×' : '+') + formatNumber(result.gained);
      floatRef.current?.spawn(px, py, text, result.crit);
    },
    [onClick, floatRef]
  );

  return (
    <div ref={wrapperRef} className={`book-wrapper stage-${stage.level}`}>
      {/* Camadas atmosféricas atrás do livro */}
      <div className="book-aura" aria-hidden />
      <div className="book-glow" aria-hidden />
      <div className="summon-ring" aria-hidden>
        <svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="ringGrad" cx="50%" cy="50%" r="50%">
              <stop offset="60%" stopColor="transparent" />
              <stop offset="100%" stopColor="#b58aff" stopOpacity="0.35" />
            </radialGradient>
          </defs>
          <circle cx="150" cy="150" r="140" fill="none" stroke="#b58aff" strokeWidth="0.6" opacity="0.45" />
          <circle cx="150" cy="150" r="120" fill="none" stroke="#b58aff" strokeWidth="0.4" strokeDasharray="2 6" opacity="0.55" />
          <circle cx="150" cy="150" r="100" fill="none" stroke="#b58aff" strokeWidth="0.4" strokeDasharray="1 10" opacity="0.4" />
          {/* Pentágono arcano sutil */}
          <polygon
            points="150,30 264,113 220,247 80,247 36,113"
            fill="none"
            stroke="#b58aff"
            strokeWidth="0.5"
            opacity="0.25"
          />
          {/* Runas orbitando */}
          <g className="orbit-runes" fontFamily="'Segoe UI Symbol', serif" fontSize="14" fill="#b58aff" opacity="0.7">
            <text x="150" y="22" textAnchor="middle">ᚦ</text>
            <text x="278" y="155" textAnchor="middle">ᚱ</text>
            <text x="150" y="290" textAnchor="middle">ᛇ</text>
            <text x="22" y="155" textAnchor="middle">ᛜ</text>
            <text x="245" y="65" textAnchor="middle">ᛗ</text>
            <text x="55" y="245" textAnchor="middle">ᚲ</text>
            <text x="245" y="245" textAnchor="middle">ᛏ</text>
            <text x="55" y="65" textAnchor="middle">ᚨ</text>
          </g>
        </svg>
      </div>

      <div
        ref={bookRef}
        className="book"
        role="button"
        aria-label="Livro do Vazio. Clique para coletar Fragmentos."
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
            const fake = {
              preventDefault() {},
              clientX: rect.left + rect.width / 2,
              clientY: rect.top + rect.height / 2,
              currentTarget: e.currentTarget
            } as unknown as React.PointerEvent<HTMLDivElement>;
            handlePointerDown(fake);
          }
        }}
      >
        <svg
          className="book-svg"
          viewBox="0 0 200 240"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden
        >
          <defs>
            <linearGradient id="cover" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2a1733" />
              <stop offset="55%" stopColor="#160b22" />
              <stop offset="100%" stopColor="#080410" />
            </linearGradient>
            <linearGradient id="leather" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3a2244" stopOpacity="0.0" />
              <stop offset="50%" stopColor="#3a2244" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#1a0d22" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="goldEdge" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f0d27a" />
              <stop offset="50%" stopColor="#a37a2a" />
              <stop offset="100%" stopColor="#5a3f15" />
            </linearGradient>
            <linearGradient id="spineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#1c0e26" />
              <stop offset="50%" stopColor="#3a1f4a" />
              <stop offset="100%" stopColor="#1c0e26" />
            </linearGradient>
            <radialGradient id="eye" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff2b8" />
              <stop offset="25%" stopColor="#f5c84a" />
              <stop offset="65%" stopColor="#8a4a12" />
              <stop offset="100%" stopColor="#150802" />
            </radialGradient>
            <radialGradient id="pupil" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000" />
              <stop offset="80%" stopColor="#1a0008" />
              <stop offset="100%" stopColor="#3a0014" />
            </radialGradient>
            <radialGradient id="gem" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#f0e1ff" />
              <stop offset="30%" stopColor="#b58aff" />
              <stop offset="100%" stopColor="#2b0e54" />
            </radialGradient>
            <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2" />
            </filter>
          </defs>

          {/* Sombra projetada */}
          <ellipse cx="100" cy="228" rx="74" ry="7" fill="#000" opacity="0.55" />

          {/* Lombada lateral (efeito 3D leve) */}
          <rect x="16" y="22" width="8" height="196" rx="2" fill="url(#spineGrad)" />

          {/* Corpo do livro */}
          <rect x="22" y="20" width="158" height="200" rx="7" fill="url(#cover)" stroke="#3a2440" strokeWidth="1.5" />
          {/* Brilho diagonal sutil de couro */}
          <rect x="22" y="20" width="158" height="200" rx="7" fill="url(#leather)" />
          {/* Borda dourada interna */}
          <rect x="28" y="26" width="146" height="188" rx="4" fill="none" stroke="url(#goldEdge)" strokeWidth="1.2" opacity="0.85" />
          {/* Linha interna fantasma */}
          <rect x="32" y="30" width="138" height="180" rx="3" fill="none" stroke="#5a3a66" strokeWidth="0.6" opacity="0.55" />

          {/* Cantos ornamentais */}
          <g className="corner-orn" fill="url(#goldEdge)" opacity="0.92">
            <path d="M28 28 L52 28 L52 33 L40 33 L33 40 L33 52 L28 52 Z" />
            <path d="M172 28 L148 28 L148 33 L160 33 L167 40 L167 52 L172 52 Z" />
            <path d="M28 212 L52 212 L52 207 L40 207 L33 200 L33 188 L28 188 Z" />
            <path d="M172 212 L148 212 L148 207 L160 207 L167 200 L167 188 L172 188 Z" />
          </g>

          {/* Correntes (acentos arcanos) */}
          <g className="chains" stroke="#7a5828" strokeWidth="1" fill="none" opacity="0.65">
            <path d="M22 95 Q14 100 22 105" />
            <path d="M22 135 Q14 140 22 145" />
            <path d="M180 95 Q188 100 180 105" />
            <path d="M180 135 Q188 140 180 145" />
          </g>

          {/* Fivela central com gema */}
          <g className="clasp">
            <rect x="90" y="96" width="20" height="48" rx="3" fill="#3a2510" stroke="#1a0d05" />
            <rect x="92" y="98" width="16" height="44" rx="2" fill="url(#goldEdge)" opacity="0.85" />
            <circle cx="100" cy="120" r="6" className="clasp-gem" fill="url(#gem)" />
            <circle cx="100" cy="120" r="6" fill="none" stroke="#1a0d05" strokeWidth="0.6" />
          </g>

          {/* Estrelas decorativas */}
          <g className="deco-stars" fill="#d6b15a" opacity="0.55">
            <circle cx="50" cy="50" r="1.2" />
            <circle cx="150" cy="50" r="1.2" />
            <circle cx="50" cy="190" r="1.2" />
            <circle cx="150" cy="190" r="1.2" />
          </g>

          {/* Runas na capa (stage 2+) */}
          <g className="runes">
            <text x="60" y="78" className="rune">ᚠ</text>
            <text x="140" y="78" className="rune" textAnchor="end">ᚷ</text>
            <text x="60" y="172" className="rune">ᛉ</text>
            <text x="140" y="172" className="rune" textAnchor="end">ᛟ</text>
            <text x="100" y="62" className="rune rune-top" textAnchor="middle">ᛞ</text>
            <text x="100" y="188" className="rune rune-top" textAnchor="middle">ᚨ</text>
          </g>

          {/* Olho (stage 3+) */}
          <g className="eye">
            {/* Pálpebras / sombras */}
            <path d="M58 120 Q100 88 142 120 Q100 152 58 120 Z" fill="#0a0410" opacity="0.7" />
            <ellipse cx="100" cy="120" rx="36" ry="22" fill="url(#eye)" />
            {/* Iris textura */}
            <circle cx="100" cy="120" r="14" fill="url(#pupil)" />
            <circle cx="100" cy="120" r="14" fill="none" stroke="#6a2a08" strokeWidth="0.6" />
            {/* Veias radiais */}
            <g stroke="#8a4a12" strokeWidth="0.4" opacity="0.6">
              <line x1="100" y1="106" x2="100" y2="98" />
              <line x1="100" y1="134" x2="100" y2="142" />
              <line x1="86" y1="120" x2="78" y2="120" />
              <line x1="114" y1="120" x2="122" y2="120" />
            </g>
            {/* Reflexo */}
            <circle cx="95" cy="115" r="3.2" fill="#fff" opacity="0.75" />
            <circle cx="105" cy="125" r="1.2" fill="#fff" opacity="0.4" />
            {/* Contorno do olho */}
            <path d="M58 120 Q100 90 142 120 Q100 150 58 120 Z" fill="none" stroke="#1a0d05" strokeWidth="1.5" />
          </g>

          {/* Rachaduras de energia (stage 4+) */}
          <g className="cracks" stroke="#b58aff" strokeWidth="1.2" fill="none" opacity="0">
            <path d="M30 60 L52 78 L44 102 L70 122" />
            <path d="M170 60 L148 86 L162 112 L132 134" />
            <path d="M42 184 L70 172 L82 198" />
            <path d="M158 184 L132 172 L122 198" />
          </g>

          {/* Brilhos pontuais nas runas (stage 5) */}
          <g className="rune-sparks" fill="#f0e1ff" opacity="0">
            <circle cx="60" cy="74" r="1.4" />
            <circle cx="140" cy="74" r="1.4" />
            <circle cx="60" cy="168" r="1.4" />
            <circle cx="140" cy="168" r="1.4" />
          </g>
        </svg>
      </div>

      <div className="book-stage-label">
        <span className="book-stage-dot" aria-hidden /> {stage.title}
      </div>
    </div>
  );
}

export const CosmicBook = memo(CosmicBookBase, (a, b) => {
  // Re-renderiza apenas quando o stage muda.
  return getBookStage(a.totalFragments).level === getBookStage(b.totalFragments).level;
});
