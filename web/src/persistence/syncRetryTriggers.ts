import type { PersistenceService, SyncOutcome } from "./persistenceService";

type OnOutcomes = (outcomes: readonly SyncOutcome[]) => void;

/** Retries unacknowledged games now, whenever the browser comes back online and when the page is being hidden. Returns the cleanup. */
export function installSyncRetries(
  persistence: Pick<PersistenceService, "retryPending">,
  onOutcomes: OnOutcomes = () => undefined,
  target: Pick<Window, "addEventListener" | "removeEventListener"> = window,
): () => void {
  const retry = () => void persistence.retryPending().then(onOutcomes);
  retry();
  target.addEventListener("online", retry);
  target.addEventListener("pagehide", retry);
  return () => {
    target.removeEventListener("online", retry);
    target.removeEventListener("pagehide", retry);
  };
}
