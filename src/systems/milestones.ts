import type { GameState } from './economy';
import { MILESTONES, type MilestoneDef } from '../data/milestones';

/** Avalia milestones e devolve os IDs recém-cumpridos (mutando o state). */
export function evaluateMilestones(state: GameState): MilestoneDef[] {
  const newly: MilestoneDef[] = [];
  for (const m of MILESTONES) {
    if (state.unlockedMilestones[m.id]) continue;
    if (m.check(state)) {
      state.unlockedMilestones[m.id] = Date.now();
      newly.push(m);
    }
  }
  return newly;
}

/** Próximo marco em aberto (o primeiro não desbloqueado da lista). */
export function getActiveMilestone(state: GameState): MilestoneDef | null {
  for (const m of MILESTONES) {
    if (!state.unlockedMilestones[m.id]) return m;
  }
  return null;
}

export function countUnlocked(state: GameState): number {
  return Object.keys(state.unlockedMilestones).length;
}

export const TOTAL_MILESTONES = MILESTONES.length;
