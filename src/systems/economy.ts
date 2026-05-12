import { UPGRADES, type UpgradeDef } from '../data/upgrades';

export interface GameState {
  fragments: number;          // Fragmentos do Vazio (recurso principal)
  totalFragments: number;     // total já gerado (usado para evolução)
  totalClicks: number;
  levels: Record<string, number>; // upgradeId -> quantidade comprada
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

  for (const def of UPGRADES) {
    const level = state.levels[def.id] ?? 0;
    if (level <= 0) continue;
    for (const eff of def.effects) {
      switch (eff.type) {
        case 'clickFlat': clickFlat += eff.value * level; break;
        case 'clickMult': clickMult *= Math.pow(eff.value, level); break;
        case 'critChance': critChance += eff.value * level; break;
        case 'autoFlat': autoFlat += eff.value * level; break;
        case 'autoMult': autoMult *= Math.pow(eff.value, level); break;
      }
    }
  }

  return {
    perClick: clickFlat * clickMult,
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
  const crit = Math.random() < stats.critChance;
  const gained = Math.max(1, Math.floor(stats.perClick * (crit ? stats.critMultiplier : 1)));
  state.fragments += gained;
  state.totalFragments += gained;
  state.totalClicks += 1;
  return { gained, crit };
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
