import type { LocalStore } from "../persistence/ports";
import { parseGameSession, type GameSession } from "./GameSession";

export interface GameSessionStore {
  /** Throws when the session cannot be stored. */
  save(session: GameSession): void;
  /** Returns null when no session is stored under the id. Throws when the stored data cannot be read. */
  find(id: string): GameSession | null;
}

const GAME_KEY_PREFIX = "tallyboard.game:";

export function createLocalGameSessionStore(local: LocalStore): GameSessionStore {
  const keyFor = (id: string) => `${GAME_KEY_PREFIX}${id}`;
  return {
    save: (session) => local.write(keyFor(session.id), session),
    find: (id) => {
      const stored = local.read(keyFor(id));
      return stored === null ? null : parseGameSession(stored);
    },
  };
}

export function createInMemoryGameSessionStore(): GameSessionStore {
  const sessions = new Map<string, GameSession>();
  return {
    save: (session) => {
      sessions.set(session.id, session);
    },
    find: (id) => sessions.get(id) ?? null,
  };
}
