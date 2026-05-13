import { memo } from 'react';
import { ANCIENTS, type AncientDef } from '../data/ancients';
import { SPECIAL_REWARDS } from '../data/upgrades';
import type { GameState } from '../systems/economy';
import {
  getAncientInvocationProgress,
  getAncientRequirementProgress,
  getAncientStatus,
  type AncientStatus
} from '../systems/ancients';
import { canSummonBoss } from '../systems/combat';
import { CTHULHU_BOSS, COSMIC_BOSSES } from '../data/enemies';
import { formatNumber } from '../utils/format';

interface Props {
  state: GameState;
  onSummon: (ancient: AncientDef) => void;
}

const STATUS_LABEL: Record<AncientStatus, string> = {
  locked: 'Bloqueado',
  ready: 'Pronto para invocar',
  summoned: 'Invocado',
  defeated: 'Derrotado'
};

function AncientsPanelBase({ state, onSummon }: Props) {
  return (
    <div className="ancients-panel">
      <div className="ancients-header">
        <h2>Antigos</h2>
        <p>Entidades cósmicas adormecidas aguardam os requisitos para serem invocadas.</p>
      </div>

      <div className="ancients-mantra">
        Os Antigos não são derrotados por sorte. Eles exigem poder, progresso e coragem.
      </div>

      <div className="ancient-list">
        {ANCIENTS.map((ancient) => (
          <AncientCard key={ancient.id} ancient={ancient} state={state} onSummon={onSummon} />
        ))}
      </div>
    </div>
  );
}

interface AncientCardProps {
  ancient: AncientDef;
  state: GameState;
  onSummon: (ancient: AncientDef) => void;
}

function AncientCard({ ancient, state, onSummon }: AncientCardProps) {
  const status = getAncientStatus(state, ancient);
  const requirements = getAncientRequirementProgress(state, ancient);
  const progress = getAncientInvocationProgress(state, ancient);
  const progressPercent = Math.round(progress * 100);
  const reward = SPECIAL_REWARDS.find((item) => item.id === ancient.rewardId);
  const boss = COSMIC_BOSSES.find((item) => item.id === ancient.bossId) ?? CTHULHU_BOSS;
  const canSummon = canSummonBoss(state, boss);
  const showKnownReward = status !== 'locked';

  return (
    <article className={`ancient-card is-${status}`}>
      <div className="ancient-card-top">
        <div>
          <div className="ancient-kicker">Invocação dos Antigos</div>
          <h3>{ancient.name}</h3>
          <div className="ancient-title">{ancient.title}</div>
        </div>
        <span className={`ancient-status is-${status}`}>{STATUS_LABEL[status]}</span>
      </div>

      <p className="ancient-description">{ancient.description}</p>

      <div className="ancient-progress-head">
        <span>Progresso da invocação</span>
        <strong>{progressPercent}%</strong>
      </div>
      <div className="ancient-progress-bar" aria-label={`Progresso da invocação: ${progressPercent}%`}>
        <div style={{ width: `${progressPercent}%` }} />
      </div>

      <div className="ancient-checklist">
        {requirements.map((requirement) => (
          <div
            key={requirement.id}
            className={`ancient-requirement${requirement.completed ? ' is-complete' : ''}`}
          >
            <span className="ancient-check-icon" aria-hidden>
              {requirement.completed ? '✓' : '✗'}
            </span>
            <div>
              <div className="ancient-requirement-main">
                {requirement.label}
                {requirement.current !== undefined && requirement.target !== undefined && (
                  <span>
                    {formatNumber(requirement.current)} / {formatNumber(requirement.target)}
                  </span>
                )}
              </div>
              {requirement.missingText && (
                <div className="ancient-requirement-missing">{requirement.missingText}</div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="ancient-reward">
        <span className="ancient-reward-label">Recompensa</span>
        {showKnownReward ? (
          <>
            <strong>{reward?.name ?? 'Olho do Abismo'}</strong>
            <span>{reward?.description ?? '+25% de ganho por clique'}</span>
          </>
        ) : (
          <strong>Recompensa desconhecida</strong>
        )}
      </div>

      {status !== 'defeated' && status !== 'summoned' && (
        <div className="ancient-action">
          <button
            type="button"
            className="ancient-summon-btn"
            disabled={!canSummon}
            onClick={() => onSummon(ancient)}
          >
            {canSummon ? `Invocar ${ancient.name}` : 'Requisitos incompletos'}
          </button>
          {!canSummon && <span>Complete todos os selos para liberar a invocação.</span>}
        </div>
      )}

      {status === 'summoned' && (
        <div className="ancient-active-note">A batalha está ativa na arena central.</div>
      )}
    </article>
  );
}

export const AncientsPanel = memo(AncientsPanelBase);
