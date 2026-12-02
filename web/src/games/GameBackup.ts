import type { GameSession } from "./GameSession";

export type GameRestore = { status: "restored"; session: GameSession } | { status: "unavailable" };

/** The backup copy of games: retried on request and consulted when the local copy is unusable. */
export interface GameBackup {
  /** Syncs the local copy again. Never rejects; the outcome shows on the save status board. */
  retry(gameId: string): Promise<void>;
  restore(gameId: string): Promise<GameRestore>;
}

/** Stands in until a backup is configured: it never restores and never reports a sync as done. */
export const UNCONFIGURED_GAME_BACKUP: GameBackup = {
  retry: () => Promise.resolve(),
  restore: () => Promise.resolve({ status: "unavailable" }),
};
