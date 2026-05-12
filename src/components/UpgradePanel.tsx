import { UPGRADES, type UpgradeDef } from '../data/upgrades';
import type { GameState } from '../systems/economy';
import { getUpgradeCost, getUpgradeLevel } from '../systems/economy';
import { UpgradeCard } from './UpgradeCard';

interface Props {
  state: GameState;
  onBuy: (def: UpgradeDef) => void;
}

export function UpgradePanel({ state, onBuy }: Props) {
  return (
    <aside className="upgrade-panel">
      <h2 className="upgrade-panel-title">Conhecimento Proibido</h2>
      <div className="upgrade-list">
        {UPGRADES.map((def) => {
          const level = getUpgradeLevel(state, def.id);
          const maxed = def.maxLevel !== undefined && level >= def.maxLevel;
          const cost = getUpgradeCost(def, level);
          const canAfford = !maxed && state.fragments >= cost;
          return (
            <UpgradeCard
              key={def.id}
              def={def}
              level={level}
              cost={cost}
              canAfford={canAfford}
              maxed={maxed}
              onBuy={() => onBuy(def)}
            />
          );
        })}
      </div>
    </aside>
  );
}
