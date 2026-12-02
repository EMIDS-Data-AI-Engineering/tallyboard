import type { GameBackup } from "../games/GameBackup";
import { parseGameSession } from "../games/GameSession";
import { gameKey } from "../games/GameSessionStore";
import type { SaveStatusBoard } from "../games/saveStatusBoard";
import type { PersistenceService } from "./persistenceService";
import { createSyncOutcomeRecorder } from "./syncOutcomeRecorder";

export interface SyncedGameBackupDependencies {
  persistence: Pick<PersistenceService, "sync" | "recover">;
  board: SaveStatusBoard;
  clock: () => Date;
}

export function createSyncedGameBackup({ persistence, board, clock }: SyncedGameBackupDependencies): GameBackup {
  const recorder = createSyncOutcomeRecorder(board, clock);
  return {
    async retry(gameId) {
      try {
        await persistence.sync(gameKey(gameId));
        recorder.succeeded(gameId);
      } catch (error) {
        recorder.failed(gameId, error);
      }
    },
    async restore(gameId) {
      const result = await persistence.recover(gameKey(gameId), parseGameSession);
      return result.value === null ? { status: "unavailable" } : { status: "restored", session: result.value };
    },
  };
}
