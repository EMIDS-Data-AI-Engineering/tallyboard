import ConfirmationPanel from "./ConfirmationPanel";

const DELETE_TITLE_ID = "delete-title";

export interface DeleteDetails {
  player: string;
  round: number;
  oldPoints: number;
  totalAfter: number;
}

export interface DeletePanelProps {
  details: DeleteDetails;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Asks whether to delete an existing score. */
export default function DeletePanel({ details, onConfirm, onCancel }: DeletePanelProps) {
  const { player, round, oldPoints, totalAfter } = details;
  return (
    <ConfirmationPanel
      titleId={DELETE_TITLE_ID}
      title="Delete score?"
      confirmLabel="Yes, delete"
      onConfirm={onConfirm}
      onCancel={onCancel}
    >
      {`Delete ${player}'s Round ${round} score of ${oldPoints}? New total would be ${totalAfter}.`}
    </ConfirmationPanel>
  );
}
