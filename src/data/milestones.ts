/**
 * Marcos (milestones) locais. Sem backend, sem rede.
 * Cada marco tem um predicado que recebe o GameState e diz se foi cumprido.
 *
 * Para adicionar/remover marcos, edite apenas este arquivo.
 */
import type { GameState } from '../systems/economy';
import { getUpgradeLevel } from '../systems/economy';

export interface MilestoneDef {
  id: string;
  title: string;
  hint: string;
  /** Predicate. Pure: não muta o state. */
  check: (s: GameState) => boolean;
}

export const MILESTONES: MilestoneDef[] = [
  {
    id: 'first_click',
    title: 'O Primeiro Sussurro',
    hint: 'Clique no livro.',
    check: (s) => s.totalClicks >= 1
  },
  {
    id: 'frag_50',
    title: 'Desperte as Runas',
    hint: 'Acumule 50 Fragmentos do Vazio.',
    check: (s) => s.totalFragments >= 50
  },
  {
    id: 'first_upgrade',
    title: 'Comprar Tinta Profana',
    hint: 'Compre seu primeiro upgrade.',
    check: (s) => getUpgradeLevel(s, 'profane_ink') >= 1
  },
  {
    id: 'first_cultist',
    title: 'Recrute um Cultista',
    hint: 'Compre um Cultista Curioso.',
    check: (s) => getUpgradeLevel(s, 'curious_cultist') >= 1
  },
  {
    id: 'frag_100',
    title: 'Cem Fragmentos do Vazio',
    hint: 'Acumule 100 Fragmentos.',
    check: (s) => s.totalFragments >= 100
  },
  {
    id: 'eye_opens',
    title: 'O Olho Abre',
    hint: 'Faça o livro alcançar o estágio 3.',
    check: (s) => s.totalFragments >= 750
  },
  {
    id: 'clicks_100',
    title: 'Devoto',
    hint: 'Realize 100 cliques no livro.',
    check: (s) => s.totalClicks >= 100
  },
  {
    id: 'frag_10k',
    title: 'Conhecimento Proibido',
    hint: 'Acumule 10.000 Fragmentos.',
    check: (s) => s.totalFragments >= 10_000
  }
];
