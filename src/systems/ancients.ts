import { ANCIENTS, type AncientDef, type AncientRequirementDef } from '../data/ancients';
import type { GameState } from './economy';

export type AncientStatus = 'locked' | 'ready' | 'summoned' | 'defeated';

export interface AncientRequirementProgress {
  id: string;
  label: string;
  completed: boolean;
  current?: number;
  target?: number;
  progress: number;
  missingText: string | null;
}

export function getAncientByBossId(bossId: string): AncientDef | undefined {
  return ANCIENTS.find((ancient) => ancient.bossId === bossId);
}

export function getAncientStatus(state: GameState, ancient: AncientDef): AncientStatus {
  const bossState = state.bosses[ancient.bossId];
  if (bossState?.defeatedAt) return 'defeated';
  if (bossState?.active) return 'summoned';
  return areAncientRequirementsComplete(state, ancient) ? 'ready' : 'locked';
}

export function evaluateAncientRequirement(
  state: GameState,
  ancient: AncientDef,
  requirement: AncientRequirementDef
): AncientRequirementProgress {
  switch (requirement.type) {
    case 'totalFragments': {
      const target = requirement.target ?? 0;
      const current = state.totalFragments;
      return buildNumericRequirement(requirement, current, target);
    }

    case 'totalClicks': {
      const target = requirement.target ?? 0;
      const current = state.totalClicks;
      return buildNumericRequirement(requirement, current, target);
    }

    case 'milestone': {
      const completed = Boolean(requirement.milestoneId && state.unlockedMilestones[requirement.milestoneId]);
      return {
        id: requirement.id,
        label: requirement.label,
        completed,
        progress: completed ? 1 : 0,
        missingText: completed ? null : requirement.missingText
      };
    }

    case 'notDefeated': {
      const defeated = Boolean(state.bosses[ancient.bossId]?.defeatedAt);
      return {
        id: requirement.id,
        label: requirement.label,
        completed: !defeated,
        progress: !defeated ? 1 : 0,
        missingText: defeated ? requirement.missingText : null
      };
    }
  }
}

export function getAncientRequirementProgress(
  state: GameState,
  ancient: AncientDef
): AncientRequirementProgress[] {
  return ancient.requirements.map((requirement) => evaluateAncientRequirement(state, ancient, requirement));
}

export function areAncientRequirementsComplete(state: GameState, ancient: AncientDef): boolean {
  return getAncientRequirementProgress(state, ancient).every((requirement) => requirement.completed);
}

export function areAncientRequirementsCompleteForBoss(state: GameState, bossId: string): boolean {
  const ancient = getAncientByBossId(bossId);
  if (!ancient) return true;
  return areAncientRequirementsComplete(state, ancient);
}

export function getAncientInvocationProgress(state: GameState, ancient: AncientDef): number {
  const status = getAncientStatus(state, ancient);
  if (status === 'summoned' || status === 'defeated') return 1;

  const requirements = getAncientRequirementProgress(state, ancient);
  if (requirements.length === 0) return 1;
  const total = requirements.reduce((sum, requirement) => sum + requirement.progress, 0);
  return Math.max(0, Math.min(1, total / requirements.length));
}

function buildNumericRequirement(
  requirement: AncientRequirementDef,
  current: number,
  target: number
): AncientRequirementProgress {
  const completed = current >= target;
  const remaining = Math.max(0, target - current);
  return {
    id: requirement.id,
    label: requirement.label,
    completed,
    current,
    target,
    progress: target > 0 ? Math.max(0, Math.min(1, current / target)) : 1,
    missingText: completed ? null : requirement.missingText.replace('{amount}', Math.ceil(remaining).toLocaleString('pt-BR'))
  };
}
