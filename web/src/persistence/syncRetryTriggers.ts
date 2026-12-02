import type { PersistenceService, SyncOutcome } from "./persistenceService";

type OnOutcomes = (outcomes: readonly SyncOutcome[]) => void;

/** Retries unacknowledged games now and whenever the browser comes back online. Returns the cleanup. */
export function installSyncRetries(
  persistence: Pick<PersistenceService, "retryPending">,
  onOutcomes: OnOutcomes = () => undefined,
  target: Pick<Window, "addEventListener" | "removeEventListener"> = window,
): () => void {
  const retry = () => void persistence.retryPending().then(onOutcomes);
  retry();
  target.addEventListener("online", retry);
  return () => target.removeEventListener("online", retry);
}
