import { PersistenceError } from "./persistenceError";
import type { SyncOutcome } from "./persistenceService";
import { gameIdOfKey } from "../games/GameSessionStore";
import type { SaveStatus, SyncFailureReason } from "../games/saveStatus";
import type { SaveStatusBoard } from "../games/saveStatusBoard";

export interface SyncOutcomeRecorder {
  succeeded(gameId: string): void;
  failed(gameId: string, error: unknown): void;
  outcomes(outcomes: readonly SyncOutcome[]): void;
}

/** Turns the result of a backend sync into the status the host sees for that game. */
export function createSyncOutcomeRecorder(board: SaveStatusBoard, clock: () => Date): SyncOutcomeRecorder {
  const savedAtOf = (gameId: string): Date | undefined => {
    const status = board.get(gameId);
    if (status?.kind === "saved") return status.at;
    return status?.kind === "sync-failed" ? status.savedAt : undefined;
  };
  const succeeded = (gameId: string) => {
    const status: SaveStatus | undefined = board.get(gameId);
    if (status?.kind !== "sync-failed") return;
    if (status.savedAt) board.record(gameId, { kind: "saved", at: status.savedAt });
    else board.clear(gameId);
  };
  const failed = (gameId: string, error: unknown) => {
    if (board.get(gameId)?.kind === "local-failed") return;
    board.record(gameId, { kind: "sync-failed", savedAt: savedAtOf(gameId), reason: failureReasonOf(error) });
  };
  return {
    succeeded,
    failed,
    outcomes(outcomes) {
      outcomes.forEach((outcome) => {
        const gameId = gameIdOfKey(outcome.key);
        if (gameId === null) return;
        if (outcome.ok) succeeded(gameId);
        else failed(gameId, outcome.error);
      });
    },
  };
}

function failureReasonOf(error: unknown): SyncFailureReason {
  return error instanceof PersistenceError && error.kind === "sync-unconfigured" ? "unconfigured" : "unreachable";
}
