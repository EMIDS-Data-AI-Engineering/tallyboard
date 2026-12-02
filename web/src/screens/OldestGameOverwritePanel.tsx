import type { SavedGameRow } from "../savedGames/SavedGameCatalog";
import ConfirmationPanel from "./ConfirmationPanel";
import { OLDEST_GAME_OVERWRITE_TITLE, oldestGameWarning } from "./GameNotices";

interface OldestGameOverwritePanelProps {
  game: SavedGameRow;
  onProceed: () => void;
  onCancel: () => void;
}

export default function OldestGameOverwritePanel({ game, onProceed, onCancel }: OldestGameOverwritePanelProps) {
  return (
    <ConfirmationPanel titleId="oldest-game-overwrite-title" title={OLDEST_GAME_OVERWRITE_TITLE} confirmLabel="Proceed" initialFocus="cancel" onConfirm={onProceed} onCancel={onCancel}>
      {oldestGameWarning(game)}
    </ConfirmationPanel>
  );
}
