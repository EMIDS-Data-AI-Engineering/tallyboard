import type { GameSession } from "../games/GameSession";
import type { GameSessionStore } from "../games/GameSessionStore";
import { PersistenceError } from "../persistence/persistenceError";

export type GameSessionLoad = { status: "found"; session: GameSession } | { status: "missing" } | { status: "unreadable" };

export function loadGameSession(store: GameSessionStore, gameId: string): GameSessionLoad {
  try {
    const session = store.find(gameId);
    return session === null ? { status: "missing" } : { status: "found", session };
  } catch (failure) {
    if (failure instanceof PersistenceError) {
      return { status: "unreadable" };
    }
    throw failure;
  }
}
