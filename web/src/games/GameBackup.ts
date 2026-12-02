import type { GameSession } from "./GameSession";
import type { SaveStatusBoard } from "./saveStatusBoard";

export type GameRestore = { status: "restored"; session: GameSession } | { status: "unavailable" };

/** The backup copy of games: retried on request and consulted when the local copy is unusable. */
export interface GameBackup {
  /** Syncs the local copy again. The outcome shows on the save status board. */
  retry(gameId: string): Promise<void>;
  restore(gameId: string): Promise<GameRestore>;
}

const UNAVAILABLE: GameRestore = { status: "unavailable" };

/** Stands in until a backup is configured, recording on the board that the sync did not happen. */
export function createUnconfiguredGameBackup(board: SaveStatusBoard): GameBackup {
  return {
    retry(gameId) {
      const current = board.get(gameId);
      const savedAt = current?.kind === "saved" ? current.at : current?.kind === "sync-failed" ? current.savedAt : undefined;
      if (current?.kind !== "local-failed") board.record(gameId, { kind: "sync-failed", savedAt, reason: "unconfigured" });
      return Promise.resolve();
    },
    restore: () => Promise.resolve(UNAVAILABLE),
  };
}

/** A backup with no board to report on: retry rejects, so it can never look like a success. */
export const UNCONFIGURED_GAME_BACKUP: GameBackup = {
  retry: () => Promise.reject(new Error("Backup sync is not configured.")),
  restore: () => Promise.resolve(UNAVAILABLE),
};
