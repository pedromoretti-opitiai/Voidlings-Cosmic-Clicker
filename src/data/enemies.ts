export type EnemyType = 'cosmic_boss';

export interface CosmicBossDef {
  id: string;
  name: string;
  title: string;
  type: EnemyType;
  maxHealth: number;
  rewardFragments: number;
  unlockTotalFragments: number;
  rewardId: string;
  description: string;
}

export const CTHULHU_BOSS: CosmicBossDef = {
  id: 'cthulhu',
  name: 'Cthulhu',
  title: 'O Deus Adormecido',
  type: 'cosmic_boss',
  maxHealth: 500_000,
  rewardFragments: 250_000,
  unlockTotalFragments: 100_000,
  rewardId: 'abyss_eye',
  description: 'As estrelas se alinharam. Das profundezas do vazio, Cthulhu desperta para consumir a realidade.'
};

export const COSMIC_BOSSES: CosmicBossDef[] = [CTHULHU_BOSS];
