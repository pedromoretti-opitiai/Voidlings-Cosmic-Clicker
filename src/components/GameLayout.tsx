import { useRef } from 'react';
import { ResourceBar } from './ResourceBar';
import { CosmicBook } from './CosmicBook';
import { UpgradePanel } from './UpgradePanel';
import { FloatingTextLayer, type FloatingTextHandle } from './FloatingText';
import { MilestoneTracker } from './MilestoneTracker';
import { BossPanel } from './BossPanel';
import { useGame } from '../systems/useGame';
import type { AncientDef } from '../data/ancients';

export function GameLayout() {
  const { viewState, viewStats, click, buy, reset, summonCthulhu, activatePlayerAbility, toasts } = useGame();
  const floatRef = useRef<FloatingTextHandle | null>(null);

  const summonAncient = (ancient: AncientDef) => {
    if (ancient.bossId === 'cthulhu') summonCthulhu();
  };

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
          <BossPanel state={viewState} stats={viewStats} onSummon={summonCthulhu} />
        </div>

        <UpgradePanel
          state={viewState}
          onBuy={buy}
          onSummonAncient={summonAncient}
          onActivateAbility={activatePlayerAbility}
        />
      </main>

      <footer className="game-foot">
        <span>Voidlings: Cosmic Clicker · v0.1.0</span>
      </footer>
    </div>
  );
}
