import type { SaveStatus } from "./saveStatus";

type Listener = () => void;

/** The latest save status per game id, observable so a screen can follow it. */
export interface SaveStatusBoard {
  record(gameId: string, status: SaveStatus): void;
  get(gameId: string): SaveStatus | undefined;
  clear(gameId: string): void;
  subscribe(listener: Listener): () => void;
}

export function createSaveStatusBoard(): SaveStatusBoard {
  const statuses = new Map<string, SaveStatus>();
  const listeners = new Set<Listener>();
  return {
    record(gameId, status) {
      statuses.set(gameId, status);
      listeners.forEach((listener) => listener());
    },
    get: (gameId) => statuses.get(gameId),
    clear(gameId) {
      statuses.delete(gameId);
      listeners.forEach((listener) => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}
