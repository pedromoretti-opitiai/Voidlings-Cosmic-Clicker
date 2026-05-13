import { useCallback, useEffect, useRef, useState } from 'react';
import {
  applyClick,
  applyTick,
  buyUpgrade,
  computeStats,
  createInitialState,
  type ClickResult,
  type DerivedStats,
  type GameState
} from '../systems/economy';
import { loadState, saveState, clearSave } from '../systems/save';
import { evaluateMilestones } from './milestones';
import type { MilestoneDef } from '../data/milestones';
import type { UpgradeDef } from '../data/upgrades';
import { CTHULHU_BOSS } from '../data/enemies';
import { applyBossDamage, summonBoss } from './combat';
import { activateAbility } from './playerAbilities';

const UI_REFRESH_MS = 100;   // 10Hz UI -- não afeta o clique
const TICK_MS = 100;         // produção automática granular
const SAVE_MS = 5000;        // autosave

/**
 * Shallow clone seguro do GameState.
 * Cria uma nova referência de objeto para que React.memo enxergue a mudança.
 */
function cloneState(s: GameState): GameState {
  return {
    ...s,
    levels: { ...s.levels },
    specialRewards: { ...s.specialRewards },
    abilities: { ...s.abilities },
    bosses: { ...s.bosses },
    unlockedMilestones: { ...s.unlockedMilestones }
  };
}

/**
 * Hook central do jogo.
 *
 * Arquitetura de dois níveis:
 *  - stateRef.current  → estado mutável (cliques e ticks NÃO causam re-render)
 *  - viewState/viewStats → snapshots React; só são atualizados via syncUi()
 *
 * O dirtyRef sinaliza que houve mutação desde o último sync.
 * O uiInterval chama syncUi() a cada 100ms se dirty=true.
 * Compras e reset chamam syncUi() imediatamente para feedback instantâneo.
 */
export function useGame() {
  // Estado mutável — nunca passado diretamente a componentes memoizados
  const stateRef = useRef<GameState>(loadState());
  const dirtyRef = useRef(false);

  // Snapshots React: novas referências a cada sync, habilitando React.memo
  const [viewState, setViewState] = useState<GameState>(() => cloneState(stateRef.current));
  const [viewStats, setViewStats] = useState<DerivedStats>(() => computeStats(stateRef.current));
  const [toasts, setToasts] = useState<MilestoneDef[]>([]);

  /** Publica um novo snapshot do estado mutável para a UI React. */
  const syncUi = useCallback(() => {
    const s = stateRef.current;
    setViewState(cloneState(s));
    setViewStats(computeStats(s));
    dirtyRef.current = false;
  }, []);

  const pushMilestoneToasts = useCallback((ms: MilestoneDef[]) => {
    if (ms.length === 0) return;
    setToasts((prev) => [...prev, ...ms]);
    ms.forEach((m) => {
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== m.id));
      }, 4000);
    });
  }, []);

  useEffect(() => {
    let lastTime = performance.now();

    // Tick de produção automática
    const tickInterval = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      const stats = computeStats(stateRef.current);
      applyTick(stateRef.current, stats, dt);
      const newly = evaluateMilestones(stateRef.current);
      if (newly.length > 0) pushMilestoneToasts(newly);
      dirtyRef.current = true;
    }, TICK_MS);

    // Refresh de UI: apenas publica se houve mutação
    const uiInterval = window.setInterval(() => {
      if (dirtyRef.current) syncUi();
    }, UI_REFRESH_MS);

    const saveInterval = window.setInterval(() => {
      saveState(stateRef.current);
    }, SAVE_MS);

    const onBeforeUnload = () => saveState(stateRef.current);
    window.addEventListener('beforeunload', onBeforeUnload);
    document.addEventListener('visibilitychange', onBeforeUnload);

    return () => {
      window.clearInterval(tickInterval);
      window.clearInterval(uiInterval);
      window.clearInterval(saveInterval);
      window.removeEventListener('beforeunload', onBeforeUnload);
      document.removeEventListener('visibilitychange', onBeforeUnload);
    };
  }, [pushMilestoneToasts, syncUi]);

  /**
   * Clique no livro.
   * Muta stateRef e marca dirty — o uiInterval publica em até 100ms.
   * NÃO chama syncUi() para manter o clique leve.
   */
  const click = useCallback((): ClickResult => {
    const stats = computeStats(stateRef.current);
    const result = applyClick(stateRef.current, stats);
    applyBossDamage(stateRef.current, CTHULHU_BOSS, result.gained);
    const newly = evaluateMilestones(stateRef.current);
    if (newly.length > 0) pushMilestoneToasts(newly);
    dirtyRef.current = true;
    return result;
  }, [pushMilestoneToasts]);

  /**
   * Compra de upgrade.
   * Chama syncUi() imediatamente para refletir novo custo e nível sem atraso.
   */
  const buy = useCallback((def: UpgradeDef): boolean => {
    const ok = buyUpgrade(stateRef.current, def);
    if (ok) {
      const newly = evaluateMilestones(stateRef.current);
      if (newly.length > 0) pushMilestoneToasts(newly);
      syncUi();
    }
    return ok;
  }, [pushMilestoneToasts, syncUi]);

  const summonCthulhu = useCallback((): boolean => {
    const ok = summonBoss(stateRef.current, CTHULHU_BOSS);
    if (ok) syncUi();
    return ok;
  }, [syncUi]);

  const activatePlayerAbility = useCallback((abilityId: string): boolean => {
    const ok = activateAbility(stateRef.current, abilityId);
    if (ok) syncUi();
    return ok;
  }, [syncUi]);

  /** Reset: recria estado zerado e sincroniza imediatamente. */
  const reset = useCallback(() => {
    clearSave();
    stateRef.current = createInitialState();
    setToasts([]);
    syncUi();
  }, [syncUi]);

  return { stateRef, viewState, viewStats, click, buy, reset, summonCthulhu, activatePlayerAbility, toasts };
}
