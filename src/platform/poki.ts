/**
 * Stub do Poki SDK.
 * Hoje não faz nada. Quando for integrar, basta substituir as funções
 * por chamadas ao SDK oficial. Mantém o resto do jogo desacoplado.
 *
 * Docs futuras: https://sdk.poki.com/
 */

export const Poki = {
  async init(): Promise<void> {
    // no-op até integrar
  },
  gameplayStart(): void {},
  gameplayStop(): void {},
  commercialBreak(): Promise<void> {
    return Promise.resolve();
  },
  rewardedBreak(): Promise<boolean> {
    return Promise.resolve(false);
  }
};
