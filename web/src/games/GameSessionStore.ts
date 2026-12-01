import type { LocalStore } from "../persistence/ports";
import { parseGameSession, type GameSession } from "./GameSession";

export interface GameSessionStore {
  /** Throws when the session cannot be stored. */
  save(session: GameSession): void;
  /** Returns null when no session has that id. */
  find(id: string): GameSession | null;
}

const GAME_KEY_PREFIX = "tallyboard.game:";

function gameKey(id: string): string {
  return `${GAME_KEY_PREFIX}${id}`;
}

export function createLocalGameSessionStore(local: LocalStore): GameSessionStore {
  return {
    save: (session) => local.write(gameKey(session.id), session),
    find: (id) => {
      const record = local.read(gameKey(id));
      return record === null ? null : parseGameSession(record);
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
