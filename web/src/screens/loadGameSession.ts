import { parseGameSession, type GameSession } from "../games/GameSession";
import type { GameSessionStore } from "../games/GameSessionStore";
import { isStorageFailure } from "./isStorageFailure";

export type GameSessionLoad = { status: "found"; session: GameSession } | { status: "missing" } | { status: "unreadable" };

export function loadGameSession(store: GameSessionStore, gameId: string): GameSessionLoad {
  try {
    const session = store.find(gameId);
    return session === null ? { status: "missing" } : { status: "found", session: parseGameSession(session) };
  } catch (failure) {
    if (isStorageFailure(failure)) {
      return { status: "unreadable" };
    }
    throw failure;
  }
}
