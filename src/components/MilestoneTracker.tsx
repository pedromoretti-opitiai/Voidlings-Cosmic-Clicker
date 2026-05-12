import { memo } from 'react';
import type { GameState } from '../systems/economy';
import { getActiveMilestone, countUnlocked, TOTAL_MILESTONES } from '../systems/milestones';
import type { MilestoneDef } from '../data/milestones';

interface Props {
  state: GameState;
  toasts: MilestoneDef[];
}

function MilestoneTrackerBase({ state, toasts }: Props) {
  const active = getActiveMilestone(state);
  const done = countUnlocked(state);

  return (
    <>
      <div className="milestone-tracker" aria-live="polite">
        <div className="milestone-tracker-meta">
          <span className="milestone-tracker-progress">{done}/{TOTAL_MILESTONES}</span>
          <span className="milestone-tracker-label">Objetivos</span>
        </div>
        {active ? (
          <div className="milestone-tracker-body">
            <div className="milestone-tracker-title">{active.title}</div>
            <div className="milestone-tracker-hint">{active.hint}</div>
          </div>
        ) : (
          <div className="milestone-tracker-body">
            <div className="milestone-tracker-title">Tudo descoberto</div>
            <div className="milestone-tracker-hint">O Vazio guarda novos segredos...</div>
          </div>
        )}
      </div>

      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            <span className="toast-icon" aria-hidden>✦</span>
            <div className="toast-body">
              <div className="toast-title">Marco alcançado</div>
              <div className="toast-text">{t.title}</div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export const MilestoneTracker = memo(MilestoneTrackerBase);
