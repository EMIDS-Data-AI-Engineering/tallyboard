import type { LocalStore } from "../persistence/ports";
import { parseGameSession, type GameSession } from "./GameSession";

export interface GameSessionStore {
  /** Throws when the session cannot be stored. */
  save(session: GameSession): void;
  /** Returns null when no session is stored under the id. Throws when the stored data cannot be read. */
  find(id: string): GameSession | null;
}

export const GAME_KEY_PREFIX = "tallyboard.game:";

export const gameKey = (id: string): string => `${GAME_KEY_PREFIX}${id}`;

/** The game id a storage key belongs to, or null for a key that is not a game's. */
export const gameIdOfKey = (key: string): string | null => (key.startsWith(GAME_KEY_PREFIX) ? key.slice(GAME_KEY_PREFIX.length) : null);

export function createLocalGameSessionStore(local: LocalStore): GameSessionStore {
  return {
    save: (session) => local.write(gameKey(session.id), session),
    find: (id) => {
      const stored = local.read(gameKey(id));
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
