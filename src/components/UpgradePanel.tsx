import { useState } from 'react';
import type { AncientDef } from '../data/ancients';
import { UPGRADES, type UpgradeDef } from '../data/upgrades';
import type { GameState } from '../systems/economy';
import { getUpgradeCost, getUpgradeLevel } from '../systems/economy';
import { UpgradeCard } from './UpgradeCard';
import { AncientsPanel } from './AncientsPanel';
import { PlayerAbilitiesPanel } from './PlayerAbilitiesPanel';

interface Props {
  state: GameState;
  onBuy: (def: UpgradeDef) => void;
  onSummonAncient: (ancient: AncientDef) => void;
  onActivateAbility: (abilityId: string) => void;
}

type PanelTab = 'upgrades' | 'ancients' | 'abilities';

export function UpgradePanel({ state, onBuy, onSummonAncient, onActivateAbility }: Props) {
  const [activeTab, setActiveTab] = useState<PanelTab>('upgrades');

  return (
    <aside className="upgrade-panel">
      <div className="panel-tabs" role="tablist" aria-label="Áreas principais">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'upgrades'}
          className={activeTab === 'upgrades' ? 'is-active' : ''}
          onClick={() => setActiveTab('upgrades')}
        >
          Conhecimento
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'ancients'}
          className={activeTab === 'ancients' ? 'is-active' : ''}
          onClick={() => setActiveTab('ancients')}
        >
          Antigos
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'abilities'}
          className={activeTab === 'abilities' ? 'is-active' : ''}
          onClick={() => setActiveTab('abilities')}
        >
          Habilidades
        </button>
      </div>

      {activeTab === 'upgrades' ? (
        <>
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
        </>
      ) : activeTab === 'ancients' ? (
        <AncientsPanel state={state} onSummon={onSummonAncient} />
      ) : (
        <PlayerAbilitiesPanel state={state} onActivate={onActivateAbility} />
      )}
    </aside>
  );
}
