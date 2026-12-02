import { gameIdOfKey, gameKey, type GameSessionStore } from "../games/GameSessionStore";
import { parseGameSession, type GameSession } from "../games/GameSession";
import type { SaveStatusBoard } from "../games/saveStatusBoard";
import type { PersistenceService } from "./persistenceService";
import { createSyncOutcomeRecorder } from "./syncOutcomeRecorder";

export interface AutoSavingGameSessionStoreDependencies {
  persistence: Pick<PersistenceService, "writeLocal" | "readLocal" | "sync" | "retryPending">;
  board: SaveStatusBoard;
  clock: () => Date;
}

/** Saves locally first and synchronously, then syncs to the backend in the background. */
export function createAutoSavingGameSessionStore({ persistence, board, clock }: AutoSavingGameSessionStoreDependencies): GameSessionStore {
  const recorder = createSyncOutcomeRecorder(board, clock);

  function writeLocally(session: GameSession): void {
    try {
      persistence.writeLocal(gameKey(session.id), session);
    } catch (error) {
      board.record(session.id, { kind: "local-failed" });
      throw error;
    }
    board.record(session.id, { kind: "saved", at: clock() });
  }

  function syncInBackground(session: GameSession): void {
    const key = gameKey(session.id);
    persistence.sync(key).then(
      () => recorder.succeeded(session.id),
      (error) => recorder.failed(session.id, error),
    );
    void persistence.retryPending().then((outcomes) => recorder.outcomes(outcomes.filter((outcome) => outcome.key !== key)));
  }

  return {
    save(session) {
      writeLocally(session);
      syncInBackground(session);
    },
    find(id) {
      const stored = persistence.readLocal(gameKey(id));
      return stored === null ? null : parseGameSession(stored);
    },
  };
}
