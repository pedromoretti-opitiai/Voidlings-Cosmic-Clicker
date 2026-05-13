import { createInitialState, type GameState } from './economy';

const STORAGE_KEY = 'voidlings.save.v1';
const SAVE_VERSION = 1;

interface SaveBlob {
  version: number;
  state: GameState;
  savedAt: number;
}

export function loadState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const blob = JSON.parse(raw) as SaveBlob;
    if (!blob || blob.version !== SAVE_VERSION || !blob.state) {
      return createInitialState();
    }
    // Sanidade básica
    const base = createInitialState();
    return {
      ...base,
      ...blob.state,
      levels: { ...(blob.state.levels ?? {}) },
      specialRewards: { ...(blob.state.specialRewards ?? {}) },
      abilities: { ...(blob.state.abilities ?? {}) },
      bosses: { ...(blob.state.bosses ?? {}) },
      unlockedMilestones: { ...(blob.state.unlockedMilestones ?? {}) }
    };
  } catch {
    return createInitialState();
  }
}

export function saveState(state: GameState): void {
  try {
    const blob: SaveBlob = {
      version: SAVE_VERSION,
      state,
      savedAt: Date.now()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(blob));
  } catch {
    // sem-op: storage cheio ou indisponível
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // sem-op
  }
}
