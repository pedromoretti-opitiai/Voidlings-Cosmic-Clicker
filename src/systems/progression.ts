/**
 * Progressão visual do Livro do Vazio.
 * O nível é derivado do total acumulado de Fragmentos (não do saldo atual).
 *
 * Para ajustar o ritmo de evolução visual, mude apenas os thresholds abaixo.
 */

export interface BookStage {
  level: 1 | 2 | 3 | 4 | 5;
  threshold: number;
  title: string;
}

export const BOOK_STAGES: BookStage[] = [
  { level: 1, threshold: 0,       title: 'Livro Antigo' },
  { level: 2, threshold: 50,      title: 'Runas Acesas' },
  { level: 3, threshold: 750,     title: 'Olho na Capa' },
  { level: 4, threshold: 10_000,  title: 'Aura Cósmica' },
  { level: 5, threshold: 100_000, title: 'Livro Vivo' }
];

export function getBookStage(totalFragments: number): BookStage {
  let stage = BOOK_STAGES[0];
  for (const s of BOOK_STAGES) {
    if (totalFragments >= s.threshold) stage = s;
  }
  return stage;
}
