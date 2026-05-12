import { memo } from 'react';
import type { GameState } from '../systems/economy';
import { computeStats } from '../systems/economy';
import { formatNumber } from '../utils/format';

interface Props {
  state: GameState;
  onReset: () => void;
}

function ResourceBarBase({ state, onReset }: Props) {
  const stats = computeStats(state);
  return (
    <header className="resource-bar">
      <div className="resource-main">
        <span className="resource-icon" aria-hidden>✦</span>
        <div className="resource-text">
          <div className="resource-value">{formatNumber(state.fragments)}</div>
          <div className="resource-label">Fragmentos do Vazio</div>
        </div>
      </div>
      <div className="resource-stats">
        <div className="stat">
          <div className="stat-value">{formatNumber(stats.perClick)}</div>
          <div className="stat-label">por clique</div>
        </div>
        <div className="stat">
          <div className="stat-value">{formatNumber(stats.perSecond)}</div>
          <div className="stat-label">sussurros/s</div>
        </div>
        {stats.critChance > 0 && (
          <div className="stat">
            <div className="stat-value">{(stats.critChance * 100).toFixed(0)}%</div>
            <div className="stat-label">crítico x{stats.critMultiplier}</div>
          </div>
        )}
      </div>
      <button
        className="reset-btn"
        onClick={() => {
          if (confirm('Resetar todo o progresso?')) onReset();
        }}
        title="Reiniciar progresso"
      >
        ⟲
      </button>
    </header>
  );
}

export const ResourceBar = memo(ResourceBarBase);
