import { SPECIAL_REWARDS, UPGRADES, type UpgradeDef, type UpgradeEffect } from '../data/upgrades';
import type { BossState } from './combat';
import type { PlayerAbilityRuntimeState } from './playerAbilities';
import { getActiveClickMultiplier, getRitualCriticalEffect } from './playerAbilities';

export interface GameState {
  fragments: number;          // Fragmentos do Vazio (recurso principal)
  totalFragments: number;     // total já gerado (usado para evolução)
  totalClicks: number;
  levels: Record<string, number>; // upgradeId -> quantidade comprada
  specialRewards: Record<string, number>; // rewardId -> timestamp de desbloqueio
  abilities: Record<string, PlayerAbilityRuntimeState>; // abilityId -> estado ativo/cooldown
  bosses: Record<string, BossState>; // bossId -> progresso de combate
  unlockedMilestones: Record<string, number>; // milestoneId -> timestamp
  lastTick: number;           // timestamp do último tick (para offline futuro)
}

export interface DerivedStats {
  perClick: number;
  critChance: number;
  critMultiplier: number;
  perSecond: number;
}

export const CRIT_MULTIPLIER = 5;

export function createInitialState(): GameState {
  return {
    fragments: 0,
    totalFragments: 0,
    totalClicks: 0,
    levels: {},
    specialRewards: {},
    abilities: {},
    bosses: {},
    unlockedMilestones: {},
    lastTick: Date.now()
  };
}

export function getUpgradeLevel(state: GameState, id: string): number {
  return state.levels[id] ?? 0;
}

export function getUpgradeCost(def: UpgradeDef, level: number): number {
  return Math.ceil(def.baseCost * Math.pow(def.costMultiplier, level));
}

export function canBuy(state: GameState, def: UpgradeDef): boolean {
  const level = getUpgradeLevel(state, def.id);
  if (def.maxLevel !== undefined && level >= def.maxLevel) return false;
  return state.fragments >= getUpgradeCost(def, level);
}

/**
 * Calcula estatísticas derivadas a partir dos níveis de upgrades.
 * Pure function — fácil de testar e de reusar.
 */
export function computeStats(state: GameState): DerivedStats {
  let clickFlat = 1;       // clique base = 1
  let clickMult = 1;
  let critChance = 0;
  let autoFlat = 0;
  let autoMult = 1;

  const applyEffect = (eff: UpgradeEffect, level: number) => {
    switch (eff.type) {
      case 'clickFlat': clickFlat += eff.value * level; break;
      case 'clickMult': clickMult *= Math.pow(eff.value, level); break;
      case 'critChance': critChance += eff.value * level; break;
      case 'autoFlat': autoFlat += eff.value * level; break;
      case 'autoMult': autoMult *= Math.pow(eff.value, level); break;
    }
  };

  for (const def of UPGRADES) {
    const level = state.levels[def.id] ?? 0;
    if (level <= 0) continue;
    for (const eff of def.effects) {
      applyEffect(eff, level);
    }
  }

  for (const reward of SPECIAL_REWARDS) {
    if (!state.specialRewards[reward.id]) continue;
    for (const eff of reward.effects) {
      applyEffect(eff, 1);
    }
  }

  return {
    perClick: clickFlat * clickMult * getActiveClickMultiplier(state),
    critChance: Math.min(critChance, 1),
    critMultiplier: CRIT_MULTIPLIER,
    perSecond: autoFlat * autoMult
  };
}

/** Resultado de um clique, para feedback visual. */
export interface ClickResult {
  gained: number;
  crit: boolean;
}

export function applyClick(state: GameState, stats: DerivedStats): ClickResult {
  const normalCrit = Math.random() < stats.critChance;
  const ritualCritical = getRitualCriticalEffect(state);
  const ritualCrit = ritualCritical ? Math.random() < ritualCritical.chance : false;
  const critMultiplier = Math.max(
    normalCrit ? stats.critMultiplier : 1,
    ritualCrit && ritualCritical ? ritualCritical.multiplier : 1
  );
  const gained = Math.max(1, Math.floor(stats.perClick * critMultiplier));
  state.fragments += gained;
  state.totalFragments += gained;
  state.totalClicks += 1;
  return { gained, crit: normalCrit || ritualCrit };
}

export function applyTick(state: GameState, stats: DerivedStats, dtSeconds: number): number {
  const gained = stats.perSecond * dtSeconds;
  if (gained <= 0) return 0;
  state.fragments += gained;
  state.totalFragments += gained;
  return gained;
}

export function buyUpgrade(state: GameState, def: UpgradeDef): boolean {
  const level = getUpgradeLevel(state, def.id);
  if (def.maxLevel !== undefined && level >= def.maxLevel) return false;
  const cost = getUpgradeCost(def, level);
  if (state.fragments < cost) return false;
  state.fragments -= cost;
  state.levels[def.id] = level + 1;
  return true;
}
