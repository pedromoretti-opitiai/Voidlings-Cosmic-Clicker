import { useRef } from 'react';
import { ResourceBar } from './ResourceBar';
import { CosmicBook } from './CosmicBook';
import { UpgradePanel } from './UpgradePanel';
import { FloatingTextLayer, type FloatingTextHandle } from './FloatingText';
import { MilestoneTracker } from './MilestoneTracker';
import { useGame } from '../systems/useGame';

export function GameLayout() {
  const { viewState, click, buy, reset, toasts } = useGame();
  const floatRef = useRef<FloatingTextHandle | null>(null);

  return (
    <div className="game-root">
      <div className="bg-stars" aria-hidden />
      <div className="bg-stars bg-stars-2" aria-hidden />
      <div className="bg-nebula" aria-hidden />
      <div className="bg-fog" aria-hidden />
      <div className="bg-sigils" aria-hidden>
        <span className="sigil sigil-1">ᛟ</span>
        <span className="sigil sigil-2">ᚦ</span>
        <span className="sigil sigil-3">ᛇ</span>
        <span className="sigil sigil-4">ᚱ</span>
      </div>
      <div className="bg-vignette" aria-hidden />

      <ResourceBar state={viewState} onReset={reset} />

      <main className="game-stage">
        <div className="book-area">
          <CosmicBook
            totalFragments={viewState.totalFragments}
            onClick={click}
            floatRef={floatRef}
          />
          <FloatingTextLayer handleRef={floatRef} />
          <MilestoneTracker state={viewState} toasts={toasts} />
        </div>

        <UpgradePanel state={viewState} onBuy={buy} />
      </main>

      <footer className="game-foot">
        <span>Voidlings: Cosmic Clicker · v0.1.0</span>
      </footer>
    </div>
  );
}
