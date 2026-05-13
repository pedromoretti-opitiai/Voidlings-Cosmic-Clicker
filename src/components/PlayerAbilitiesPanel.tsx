import { memo } from 'react';
import { PLAYER_ABILITIES, type PlayerAbilityDef, type PlayerAbilityStatus } from '../data/playerAbilities';
import type { GameState } from '../systems/economy';
import {
  getAbilityRemainingSeconds,
  getAbilityStatus,
  getAbilityUnlockProgress
} from '../systems/playerAbilities';
import { formatNumber } from '../utils/format';

interface Props {
  state: GameState;
  onActivate: (abilityId: string) => void;
}

const STATUS_LABEL: Record<PlayerAbilityStatus, string> = {
  locked: 'Bloqueada',
  available: 'Disponível',
  active: 'Ativa',
  cooldown: 'Em recarga',
  passive_unlocked: 'Passiva desbloqueada'
};

function PlayerAbilitiesPanelBase({ state, onActivate }: Props) {
  return (
    <div className="abilities-panel">
      <div className="abilities-header">
        <h2>Habilidades</h2>
        <p>Símbolos, rituais e resistência mental contra a influência dos Antigos.</p>
      </div>

      <div className="ability-list">
        {PLAYER_ABILITIES.map((ability) => (
          <AbilityCard key={ability.id} ability={ability} state={state} onActivate={onActivate} />
        ))}
      </div>
    </div>
  );
}

interface AbilityCardProps {
  ability: PlayerAbilityDef;
  state: GameState;
  onActivate: (abilityId: string) => void;
}

function AbilityCard({ ability, state, onActivate }: AbilityCardProps) {
  const now = Date.now();
  const status = getAbilityStatus(state, ability, now);
  const remaining = getAbilityRemainingSeconds(state, ability, now);
  const requirements = getAbilityUnlockProgress(state, ability);
  const isActiveAbility = ability.type !== 'passive_reward';
  const canActivate = status === 'available';

  return (
    <article className={`ability-card is-${status}`}>
      <div className="ability-card-top">
        <div className="ability-icon" aria-hidden>{ability.icon}</div>
        <div className="ability-heading">
          <h3>{ability.name}</h3>
          <span>{getTypeLabel(ability)}</span>
        </div>
        <strong className={`ability-status is-${status}`}>{STATUS_LABEL[status]}</strong>
      </div>

      <p className="ability-description">{ability.description}</p>
      <div className="ability-effect">{ability.effectText}</div>

      {status === 'locked' && (
        <div className="ability-requirements">
          {requirements.map((requirement) => (
            <div
              key={requirement.label}
              className={`ability-requirement${requirement.completed ? ' is-complete' : ''}`}
            >
              <span aria-hidden>{requirement.completed ? '✓' : '✗'}</span>
              <div>
                <strong>{requirement.label}</strong>
                {requirement.current !== undefined && requirement.target !== undefined && (
                  <small>{formatNumber(requirement.current)} / {formatNumber(requirement.target)}</small>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {status !== 'locked' && (
        <div className="ability-message">{ability.visualMessage}</div>
      )}

      {isActiveAbility && (
        <div className="ability-action">
          <button type="button" disabled={!canActivate} onClick={() => onActivate(ability.id)}>
            {getButtonText(status)}
          </button>
          <div className="ability-timers">
            {status === 'active' && <span>Ativa por mais {remaining.active}s</span>}
            {status === 'cooldown' && <span>Recarga: {remaining.cooldown}s</span>}
            {status === 'available' && ability.cooldownSeconds && (
              <span>Duração {ability.durationSeconds}s · Recarga {ability.cooldownSeconds}s</span>
            )}
            {status === 'locked' && <span>Complete o requisito para desbloquear.</span>}
          </div>
        </div>
      )}
    </article>
  );
}

function getTypeLabel(ability: PlayerAbilityDef): string {
  switch (ability.type) {
    case 'active_defense': return 'Ativa · Defesa';
    case 'active_attack': return 'Ativa · Ataque';
    case 'active_critical': return 'Ativa · Crítico';
    case 'passive_reward': return 'Passiva · Recompensa';
  }
}

function getButtonText(status: PlayerAbilityStatus): string {
  switch (status) {
    case 'available': return 'Ativar';
    case 'active': return 'Habilidade ativa';
    case 'cooldown': return 'Em recarga';
    case 'locked': return 'Bloqueada';
    case 'passive_unlocked': return 'Passiva';
  }
}

export const PlayerAbilitiesPanel = memo(PlayerAbilitiesPanelBase);
