import { CTHULHU_BOSS, type CosmicBossDef } from '../data/enemies';
import type { GameState } from './economy';
import { areAncientRequirementsCompleteForBoss } from './ancients';
import { getBossDamageAfterInfluence } from './playerAbilities';

export interface BossState {
  active: boolean;
  currentHp: number;
  summonedAt?: number;
  defeatedAt?: number;
}

export interface BossDamageResult {
  bossId: string;
  damage: number;
  defeated: boolean;
  rewardFragments: number;
  rewardId?: string;
}

export function getBossState(state: GameState, bossId: string): BossState | undefined {
  return state.bosses[bossId];
}

export function isBossUnlocked(state: GameState, boss: CosmicBossDef = CTHULHU_BOSS): boolean {
  return state.totalFragments >= boss.unlockTotalFragments;
}

export function isBossDefeated(state: GameState, boss: CosmicBossDef = CTHULHU_BOSS): boolean {
  return Boolean(state.bosses[boss.id]?.defeatedAt);
}

export function canSummonBoss(state: GameState, boss: CosmicBossDef = CTHULHU_BOSS): boolean {
  const bossState = getBossState(state, boss.id);
  return (
    isBossUnlocked(state, boss) &&
    areAncientRequirementsCompleteForBoss(state, boss.id) &&
    !bossState?.active &&
    !bossState?.defeatedAt
  );
}

export function summonBoss(state: GameState, boss: CosmicBossDef = CTHULHU_BOSS): boolean {
  if (!canSummonBoss(state, boss)) return false;

  state.bosses[boss.id] = {
    active: true,
    currentHp: boss.maxHealth,
    summonedAt: Date.now()
  };

  return true;
}

export function applyBossDamage(
  state: GameState,
  boss: CosmicBossDef,
  rawDamage: number
): BossDamageResult | null {
  const bossState = getBossState(state, boss.id);
  if (!bossState?.active || bossState.defeatedAt) return null;

  const damage = getBossDamageAfterInfluence(state, boss.id, rawDamage);
  bossState.currentHp = Math.max(0, bossState.currentHp - damage);

  if (bossState.currentHp > 0) {
    return {
      bossId: boss.id,
      damage,
      defeated: false,
      rewardFragments: 0
    };
  }

  bossState.active = false;
  bossState.defeatedAt = Date.now();
  state.fragments += boss.rewardFragments;
  state.totalFragments += boss.rewardFragments;
  state.specialRewards[boss.rewardId] = bossState.defeatedAt;

  return {
    bossId: boss.id,
    damage,
    defeated: true,
    rewardFragments: boss.rewardFragments,
    rewardId: boss.rewardId
  };
}

export function getBossHealthRatio(state: GameState, boss: CosmicBossDef = CTHULHU_BOSS): number {
  const currentHp = state.bosses[boss.id]?.currentHp ?? boss.maxHealth;
  return Math.max(0, Math.min(1, currentHp / boss.maxHealth));
}
