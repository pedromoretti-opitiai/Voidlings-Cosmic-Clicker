/**
 * Configuração central dos upgrades.
 *
 * Para BALANCEAR o jogo, edite os valores `baseCost`, `costMultiplier` e os
 * `effects` aqui. Nenhuma outra parte do código precisa mudar.
 *
 * Tipos de efeito:
 *  - clickFlat:        +X por clique (somado)
 *  - clickMult:        multiplica fragmentos por clique
 *  - critChance:       soma chance de crítico (0..1)
 *  - autoFlat:         +X sussurros por segundo (somado)
 *  - autoMult:         multiplica produção automática
 */

export type UpgradeEffectType =
  | 'clickFlat'
  | 'clickMult'
  | 'critChance'
  | 'autoFlat'
  | 'autoMult';

export interface UpgradeEffect {
  type: UpgradeEffectType;
  value: number;
}

export interface UpgradeDef {
  id: string;
  name: string;
  description: string;
  icon: string; // glifo unicode / símbolo
  baseCost: number;
  costMultiplier: number;
  maxLevel?: number;
  effects: UpgradeEffect[];
}

export interface SpecialRewardDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  effects: UpgradeEffect[];
}

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'profane_ink',
    name: 'Tinta Profana',
    description: '+1 Fragmento por clique.',
    icon: '✒',
    baseCost: 10,
    costMultiplier: 1.14,
    effects: [{ type: 'clickFlat', value: 1 }]
  },
  {
    id: 'curious_cultist',
    name: 'Cultista Curioso',
    description: '+1 Sussurro por segundo.',
    icon: '☉',
    baseCost: 25,
    costMultiplier: 1.16,
    effects: [{ type: 'autoFlat', value: 1 }]
  },
  {
    id: 'cultist_finger',
    name: 'Dedo do Cultista',
    description: '+3 Fragmentos por clique.',
    icon: '☝',
    baseCost: 90,
    costMultiplier: 1.17,
    effects: [{ type: 'clickFlat', value: 3 }]
  },
  {
    id: 'pulsing_page',
    name: 'Página Pulsante',
    description: '+2% de chance de clique crítico (×5).',
    icon: '✶',
    baseCost: 250,
    costMultiplier: 1.22,
    maxLevel: 25,
    effects: [{ type: 'critChance', value: 0.02 }]
  },
  {
    id: 'ritual_candles',
    name: 'Velas do Ritual',
    description: '+5 Sussurros por segundo.',
    icon: '🕯',
    baseCost: 400,
    costMultiplier: 1.19,
    effects: [{ type: 'autoFlat', value: 5 }]
  },
  {
    id: 'wall_eye',
    name: 'Olho na Parede',
    description: 'Produção automática ×1.15.',
    icon: '👁',
    baseCost: 2000,
    costMultiplier: 1.28,
    maxLevel: 30,
    effects: [{ type: 'autoMult', value: 1.15 }]
  }
];

export const SPECIAL_REWARDS: SpecialRewardDef[] = [
  {
    id: 'abyss_eye',
    name: 'Olho do Abismo',
    description: 'Recompensa de Cthulhu. Aumenta o ganho por clique em 25%.',
    icon: '◉',
    effects: [{ type: 'clickMult', value: 1.25 }]
  }
];
