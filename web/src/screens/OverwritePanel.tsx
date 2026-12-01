import { useEffect, useRef } from "react";
import { Button } from "../components/Button";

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

/** Asks whether to replace an existing score; takes focus when it appears so the decision is announced. */
export default function OverwritePanel({ details, onConfirm, onCancel }: OverwritePanelProps) {
  const confirmButton = useRef<HTMLButtonElement>(null);
  useEffect(() => confirmButton.current?.focus(), []);
  return (
    <div role="alert" aria-labelledby={OVERWRITE_TITLE_ID} className="mt-6 rounded-md border-2 border-primary bg-surface p-4">
      <p id={OVERWRITE_TITLE_ID} className="font-bold text-text">
        Overwrite existing score?
      </p>
      <p className="mt-2 text-text">
        {details.player} already has <strong>{details.oldPoints}</strong> for Round {details.round}. Saving will replace it with{" "}
        {details.newPoints}. New total would be {details.totalAfter}.
      </p>
      <div className="mt-4 flex gap-4">
        <Button ref={confirmButton} className="min-h-11" onClick={onConfirm}>
          Yes, overwrite
        </Button>
        <Button variant="secondary" className="min-h-11" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
