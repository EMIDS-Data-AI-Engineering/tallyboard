import type { LocalStore } from "../persistence/ports";
import type { GameSession } from "./GameSession";

export interface GameSessionStore {
  /** Throws when the session cannot be stored. */
  save(session: GameSession): void;
}

export interface FindableGameSessionStore extends GameSessionStore {
  find(id: string): GameSession | null;
}

const GAME_KEY_PREFIX = "tallyboard.game:";

export function createLocalGameSessionStore(local: LocalStore): GameSessionStore {
  return {
    save: (session) => local.write(`${GAME_KEY_PREFIX}${session.id}`, session),
  };
}

export function createInMemoryGameSessionStore(): FindableGameSessionStore {
  const sessions = new Map<string, GameSession>();
  return {
    save: (session) => {
      sessions.set(session.id, session);
    },
    find: (id) => sessions.get(id) ?? null,
  };
}
