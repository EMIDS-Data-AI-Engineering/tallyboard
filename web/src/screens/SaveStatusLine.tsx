import { Button } from "../components/Button";
import { useGameSetup } from "../games/GameSetupContext";
import type { SaveStatus } from "../games/saveStatus";
import { NOT_SAVED_MESSAGE, saveSyncFailedMessage, autoSavedMessage } from "./GameNotices";
import { useSaveStatus } from "./useSaveStatus";

interface SaveStatusLineProps {
  gameId: string;
  /** Leaves out the plain Saved time, for when another live region already shows it. */
  hideSavedTime?: boolean;
}

/** The latest save result for a game. It never takes focus, so other prompts keep it. */
export default function SaveStatusLine({ gameId, hideSavedTime = false }: SaveStatusLineProps) {
  const { saveStatus, backup } = useGameSetup();
  const status = useSaveStatus(saveStatus, gameId);
  if (status === undefined || (hideSavedTime && status.kind === "saved")) return null;
  return <StatusMessage status={status} onRetry={() => void backup.retry(gameId)} />;
}

function StatusMessage({ status, onRetry }: { status: SaveStatus; onRetry: () => void }) {
  if (status.kind === "saved") {
    return (
      <p role="status" className="text-sm text-text-muted">
        {autoSavedMessage(status.at)}
      </p>
    );
  }
  if (status.kind === "local-failed") {
    return (
      <p role="alert" className="text-danger">
        {NOT_SAVED_MESSAGE}
      </p>
    );
  }
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 text-danger">
      <p>{saveSyncFailedMessage(status.reason)}</p>
      {status.savedAt && <p className="text-sm text-text-muted">{autoSavedMessage(status.savedAt)}</p>}
      {status.reason === "unreachable" && (
        <Button variant="secondary" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}
