import { InvalidGameSessionError } from "../games/GameSession";
import { PersistenceError } from "../persistence/persistenceError";

/** True for failures that mean stored data could not be read or written, as opposed to a programming error. */
export function isStorageFailure(failure: unknown): boolean {
  return failure instanceof PersistenceError || failure instanceof InvalidGameSessionError;
}
