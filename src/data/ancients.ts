export type AncientRequirementType =
  | 'totalFragments'
  | 'totalClicks'
  | 'milestone'
  | 'notDefeated';

export interface AncientRequirementDef {
  id: string;
  label: string;
  type: AncientRequirementType;
  target?: number;
  milestoneId?: string;
  missingText: string;
}

export interface AncientDef {
  id: string;
  name: string;
  title: string;
  description: string;
  bossId: string;
  rewardId: string;
  requirements: AncientRequirementDef[];
}

export const CTHULHU_ANCIENT: AncientDef = {
  id: 'cthulhu',
  name: 'Cthulhu',
  title: 'O Deus Adormecido',
  bossId: 'cthulhu',
  rewardId: 'abyss_eye',
  description: 'As estrelas se alinham lentamente. Quando os selos forem quebrados, Cthulhu poderá ser invocado.',
  requirements: [
    {
      id: 'cthulhu_total_fragments',
      label: 'Fragmentos totais',
      type: 'totalFragments',
      target: 100_000,
      missingText: 'Faltam {amount} Fragmentos do Vazio'
    },
    {
      id: 'cthulhu_total_clicks',
      label: 'Cliques totais',
      type: 'totalClicks',
      target: 5_000,
      missingText: 'Faltam {amount} cliques'
    },
    {
      id: 'cthulhu_cosmic_seal',
      label: 'Selo Cósmico',
      type: 'milestone',
      milestoneId: 'frag_10k',
      missingText: 'Alcance o marco Conhecimento Proibido'
    },
    {
      id: 'cthulhu_not_defeated',
      label: 'Cthulhu ainda não foi derrotado',
      type: 'notDefeated',
      missingText: 'Cthulhu já foi derrotado'
    }
  ]
};

export const ANCIENTS: AncientDef[] = [CTHULHU_ANCIENT];
