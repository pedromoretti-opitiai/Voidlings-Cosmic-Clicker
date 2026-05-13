export type PlayerAbilityType =
  | 'active_defense'
  | 'active_attack'
  | 'active_critical'
  | 'passive_reward';

export type PlayerAbilityStatus =
  | 'locked'
  | 'available'
  | 'active'
  | 'cooldown'
  | 'passive_unlocked';

export type PlayerAbilityUnlockRequirementType =
  | 'totalFragments'
  | 'totalClicks'
  | 'specialReward';

export interface PlayerAbilityUnlockRequirement {
  type: PlayerAbilityUnlockRequirementType;
  target?: number;
  rewardId?: string;
  label: string;
}

export type PlayerAbilityEffect =
  | { type: 'ancientPenaltyReduction'; value: number }
  | { type: 'clickMultiplier'; value: number }
  | { type: 'ritualCritical'; chance: number; multiplier: number }
  | { type: 'passiveClickMultiplier'; value: number };

export interface PlayerAbilityDef {
  id: string;
  name: string;
  description: string;
  effectText: string;
  type: PlayerAbilityType;
  icon: string;
  unlockRequirements: PlayerAbilityUnlockRequirement[];
  cooldownSeconds?: number;
  durationSeconds?: number;
  effects: PlayerAbilityEffect[];
  visualMessage: string;
}

export const PLAYER_ABILITIES: PlayerAbilityDef[] = [
  {
    id: 'protective_seal',
    name: 'Selo de Proteção',
    description: 'Enfraquece temporariamente a influência hostil dos Antigos.',
    effectText: 'Reduz em 50% penalidades causadas por bosses por 8s.',
    type: 'active_defense',
    icon: '◇',
    unlockRequirements: [
      { type: 'totalFragments', target: 10_000, label: '10.000 Fragmentos do Vazio totais' }
    ],
    durationSeconds: 8,
    cooldownSeconds: 30,
    effects: [{ type: 'ancientPenaltyReduction', value: 0.5 }],
    visualMessage: 'O Selo de Proteção enfraquece a influência cósmica.'
  },
  {
    id: 'forbidden_knowledge',
    name: 'Conhecimento Proibido',
    description: 'Amplia o poder dos cliques por um breve intervalo.',
    effectText: '+25% de ganho e dano por clique por 10s.',
    type: 'active_attack',
    icon: '✦',
    unlockRequirements: [
      { type: 'totalFragments', target: 25_000, label: '25.000 Fragmentos do Vazio totais' }
    ],
    durationSeconds: 10,
    cooldownSeconds: 45,
    effects: [{ type: 'clickMultiplier', value: 1.25 }],
    visualMessage: 'O Conhecimento Proibido amplia seu poder... mas cobra um preço.'
  },
  {
    id: 'star_ritual',
    name: 'Ritual das Estrelas',
    description: 'As constelações respondem com golpes críticos instáveis.',
    effectText: '20% de chance de causar 2x de dano por clique por 12s.',
    type: 'active_critical',
    icon: '✶',
    unlockRequirements: [
      { type: 'totalFragments', target: 50_000, label: '50.000 Fragmentos do Vazio totais' },
      { type: 'totalClicks', target: 2_500, label: '2.500 cliques totais' }
    ],
    durationSeconds: 12,
    cooldownSeconds: 60,
    effects: [{ type: 'ritualCritical', chance: 0.2, multiplier: 2 }],
    visualMessage: 'As estrelas respondem ao seu chamado.'
  },
  {
    id: 'abyss_eye_passive',
    name: 'Olho do Abismo',
    description: 'O abismo permanece aberto depois da queda de Cthulhu.',
    effectText: '+25% de ganho por clique permanentemente.',
    type: 'passive_reward',
    icon: '◉',
    unlockRequirements: [
      { type: 'specialReward', rewardId: 'abyss_eye', label: 'Derrotar Cthulhu' }
    ],
    effects: [{ type: 'passiveClickMultiplier', value: 1.25 }],
    visualMessage: 'O Abismo olha de volta.'
  }
];
