import { memo } from 'react';
import { CTHULHU_BOSS } from '../data/enemies';
import { SPECIAL_REWARDS } from '../data/upgrades';
import type { DerivedStats, GameState } from '../systems/economy';
import {
  canSummonBoss,
  getBossHealthRatio,
  getBossState,
  isBossDefeated,
  isBossUnlocked
} from '../systems/combat';
import { formatNumber } from '../utils/format';

interface Props {
  state: GameState;
  stats: DerivedStats;
  onSummon: () => void;
}

function BossPanelBase({ state, stats, onSummon }: Props) {
  const unlocked = isBossUnlocked(state, CTHULHU_BOSS);
  const bossState = getBossState(state, CTHULHU_BOSS.id);
  const defeated = isBossDefeated(state, CTHULHU_BOSS);
  const active = Boolean(bossState?.active);

  if (!unlocked && !active && !defeated) return null;

  const hp = bossState?.currentHp ?? CTHULHU_BOSS.maxHealth;
  const hpRatio = getBossHealthRatio(state, CTHULHU_BOSS);
  const hpPercent = Math.ceil(hpRatio * 100);
  const reward = SPECIAL_REWARDS.find((r) => r.id === CTHULHU_BOSS.rewardId);

  return (
    <section
      className={
        'boss-panel' +
        (active ? ' is-active' : '') +
        (defeated ? ' is-defeated' : '')
      }
      aria-live="polite"
    >
      <div className="boss-panel-orb" aria-hidden>
        <span />
      </div>

      <div className="boss-panel-body">
        <div className="boss-kicker">Ameaça Cósmica</div>
        <h2 className="boss-name">
          {CTHULHU_BOSS.name}, <span>{CTHULHU_BOSS.title}</span>
        </h2>
        <p className="boss-description">{CTHULHU_BOSS.description}</p>

        {active && (
          <>
            <div className="boss-health-top">
              <span>Vida</span>
              <strong>{hpPercent}%</strong>
            </div>
            <div className="boss-health-bar" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={hpPercent}>
              <div style={{ width: `${hpRatio * 100}%` }} />
            </div>
            <div className="boss-health-meta">
              {formatNumber(hp)} / {formatNumber(CTHULHU_BOSS.maxHealth)} PV
            </div>
            {hpRatio <= 0.3 && (
              <div className="boss-warning">O Deus Adormecido está despertando por completo.</div>
            )}
          </>
        )}

        {!active && !defeated && (
          <div className="boss-summon-row">
            <button
              className="boss-summon-btn"
              type="button"
              onClick={onSummon}
              disabled={!canSummonBoss(state, CTHULHU_BOSS)}
            >
              Invocar Cthulhu
            </button>
            <span>Seus cliques causarão cerca de {formatNumber(stats.perClick)} de dano.</span>
          </div>
        )}

        {defeated && (
          <div className="boss-reward">
            <div className="boss-reward-icon" aria-hidden>{reward?.icon ?? '◉'}</div>
            <div>
              <div className="boss-reward-name">{reward?.name ?? 'Olho do Abismo'}</div>
              <div className="boss-reward-desc">{reward?.description ?? 'Ganho por clique aumentado.'}</div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export const BossPanel = memo(BossPanelBase);
