import { PLAYER_ABILITIES, type PlayerAbilityDef, type PlayerAbilityEffect, type PlayerAbilityStatus } from '../data/playerAbilities';
import type { GameState } from './economy';

export interface PlayerAbilityRuntimeState {
  activeUntil?: number;
  cooldownUntil?: number;
  lastActivatedAt?: number;
}

export interface PlayerAbilityUnlockProgress {
  label: string;
  completed: boolean;
  current?: number;
  target?: number;
}

export const CTHULHU_DAMAGE_PENALTY = 0.2;

export function getAbilityRuntime(state: GameState, abilityId: string): PlayerAbilityRuntimeState {
  return state.abilities[abilityId] ?? {};
}

export function isAbilityUnlocked(state: GameState, ability: PlayerAbilityDef): boolean {
  return getAbilityUnlockProgress(state, ability).every((requirement) => requirement.completed);
}

export function getAbilityUnlockProgress(
  state: GameState,
  ability: PlayerAbilityDef
): PlayerAbilityUnlockProgress[] {
  return ability.unlockRequirements.map((requirement) => {
    switch (requirement.type) {
      case 'totalFragments': {
        const target = requirement.target ?? 0;
        return {
          label: requirement.label,
          completed: state.totalFragments >= target,
          current: state.totalFragments,
          target
        };
      }
      case 'totalClicks': {
        const target = requirement.target ?? 0;
        return {
          label: requirement.label,
          completed: state.totalClicks >= target,
          current: state.totalClicks,
          target
        };
      }
      case 'specialReward':
        return {
          label: requirement.label,
          completed: Boolean(requirement.rewardId && state.specialRewards[requirement.rewardId])
        };
    }
  });
}

export function getAbilityStatus(
  state: GameState,
  ability: PlayerAbilityDef,
  now = Date.now()
): PlayerAbilityStatus {
  if (!isAbilityUnlocked(state, ability)) return 'locked';
  if (ability.type === 'passive_reward') return 'passive_unlocked';

  const runtime = getAbilityRuntime(state, ability.id);
  if ((runtime.activeUntil ?? 0) > now) return 'active';
  if ((runtime.cooldownUntil ?? 0) > now) return 'cooldown';
  return 'available';
}

export function getAbilityRemainingSeconds(
  state: GameState,
  ability: PlayerAbilityDef,
  now = Date.now()
): { active: number; cooldown: number } {
  const runtime = getAbilityRuntime(state, ability.id);
  return {
    active: Math.max(0, Math.ceil(((runtime.activeUntil ?? 0) - now) / 1000)),
    cooldown: Math.max(0, Math.ceil(((runtime.cooldownUntil ?? 0) - now) / 1000))
  };
}

export function activateAbility(state: GameState, abilityId: string, now = Date.now()): boolean {
  const ability = PLAYER_ABILITIES.find((item) => item.id === abilityId);
  if (!ability || ability.type === 'passive_reward') return false;
  if (getAbilityStatus(state, ability, now) !== 'available') return false;

  state.abilities[ability.id] = {
    activeUntil: now + (ability.durationSeconds ?? 0) * 1000,
    cooldownUntil: now + (ability.cooldownSeconds ?? 0) * 1000,
    lastActivatedAt: now
  };

  return true;
}

export function isAbilityActive(state: GameState, abilityId: string, now = Date.now()): boolean {
  const ability = PLAYER_ABILITIES.find((item) => item.id === abilityId);
  return Boolean(ability && getAbilityStatus(state, ability, now) === 'active');
}

export function getActiveClickMultiplier(state: GameState, now = Date.now()): number {
  return getActiveEffects(state, now).reduce((multiplier, effect) => {
    if (effect.type !== 'clickMultiplier') return multiplier;
    return multiplier * effect.value;
  }, 1);
}

export function getRitualCriticalEffect(
  state: GameState,
  now = Date.now()
): { chance: number; multiplier: number } | null {
  const effect = getActiveEffects(state, now).find((item) => item.type === 'ritualCritical');
  return effect?.type === 'ritualCritical' ? { chance: effect.chance, multiplier: effect.multiplier } : null;
}

export function getAncientPenaltyReduction(state: GameState, now = Date.now()): number {
  const protection = getActiveEffects(state, now).find((item) => item.type === 'ancientPenaltyReduction');
  return protection?.type === 'ancientPenaltyReduction' ? protection.value : 0;
}

export function getBossDamageAfterInfluence(state: GameState, bossId: string, damage: number, now = Date.now()): number {
  if (bossId !== 'cthulhu' || !state.bosses[bossId]?.active) return damage;

  const reduction = getAncientPenaltyReduction(state, now);
  const effectivePenalty = CTHULHU_DAMAGE_PENALTY * (1 - reduction);
  return Math.max(1, Math.floor(damage * (1 - effectivePenalty)));
}

function getActiveEffects(state: GameState, now: number): PlayerAbilityEffect[] {
  return PLAYER_ABILITIES.flatMap((ability) => {
    if (ability.type === 'passive_reward') return [];
    if (getAbilityStatus(state, ability, now) !== 'active') return [];
    return ability.effects;
  });
}
