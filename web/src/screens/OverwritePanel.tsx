import ConfirmationPanel from "./ConfirmationPanel";

const OVERWRITE_TITLE_ID = "overwrite-title";

export interface OverwriteDetails {
  player: string;
  round: number;
  oldPoints: number;
  newPoints: number;
  totalAfter: number;
}

export interface OverwritePanelProps {
  details: OverwriteDetails;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Asks whether to replace an existing score. */
export default function OverwritePanel({ details, onConfirm, onCancel }: OverwritePanelProps) {
  return (
    <ConfirmationPanel
      titleId={OVERWRITE_TITLE_ID}
      title="Overwrite existing score?"
      confirmLabel="Yes, overwrite"
      onConfirm={onConfirm}
      onCancel={onCancel}
    >
      {details.player} already has <strong>{details.oldPoints}</strong> for Round {details.round}. Saving will replace it with{" "}
      {details.newPoints}. New total would be {details.totalAfter}.
    </ConfirmationPanel>
  );
}
