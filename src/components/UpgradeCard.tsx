import { memo } from 'react';
import type { UpgradeDef } from '../data/upgrades';
import { formatNumber } from '../utils/format';

interface Props {
  def: UpgradeDef;
  level: number;
  cost: number;
  canAfford: boolean;
  maxed: boolean;
  onBuy: () => void;
}

function UpgradeCardBase({ def, level, cost, canAfford, maxed, onBuy }: Props) {
  const disabled = maxed || !canAfford;
  return (
    <button
      className={
        'upgrade-card' +
        (canAfford && !maxed ? ' is-affordable' : '') +
        (maxed ? ' is-maxed' : '')
      }
      onClick={onBuy}
      disabled={disabled}
      type="button"
    >
      <div className="upgrade-icon" aria-hidden>{def.icon}</div>
      <div className="upgrade-body">
        <div className="upgrade-top">
          <span className="upgrade-name">{def.name}</span>
          <span className="upgrade-level">Nv {level}{def.maxLevel ? `/${def.maxLevel}` : ''}</span>
        </div>
        <div className="upgrade-desc">{def.description}</div>
        <div className="upgrade-cost">
          {maxed ? 'Máximo' : <>✦ {formatNumber(cost)}</>}
        </div>
      </div>
    </button>
  );
}

export const UpgradeCard = memo(UpgradeCardBase);
