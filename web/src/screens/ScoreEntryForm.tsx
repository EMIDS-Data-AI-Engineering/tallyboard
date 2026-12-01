import { useEffect, useRef } from "react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Stack } from "../components/Stack";
import OverwritePanel from "./OverwritePanel";
import { useScoreEntry } from "./useScoreEntry";

export const INVALID_POINTS_MESSAGE = "Enter a whole number, such as 5 or -3.";
export const SAVE_FAILED_MESSAGE = "The score could not be saved. Check that browser storage is available and try again.";
export const POINTS_HINT = "Enter a positive or negative integer. Positive adds points; negative deducts points.";
const POINTS_HINT_ID = "points-hint";
const POINTS_ERROR_ID = "points-error";

export interface ScoreEntryFormProps {
  player: string;
  round: number;
  existingPoints: number | null;
  /** Total the player would have after the new value replaces the existing one. */
  totalAfter: (points: number) => number;
  /** Returns false when the score could not be saved. */
  onSave: (points: number) => boolean;
}

function Alert({ id, message }: { id?: string; message: string }) {
  return (
    <p id={id} role="alert" className="text-danger">
      {message}
    </p>
  );
}

export default function ScoreEntryForm({ player, round, existingPoints, totalAfter, onSave }: ScoreEntryFormProps) {
  const entry = useScoreEntry({ existingPoints, onSave });
  const confirmButton = useRef<HTMLButtonElement>(null);

  const focusConfirmAfterCancel = useRef(false);
  const overwriteOpen = entry.pending !== null;
  useEffect(() => {
    if (overwriteOpen || !focusConfirmAfterCancel.current) return;
    focusConfirmAfterCancel.current = false;
    confirmButton.current?.focus();
  }, [overwriteOpen]);

  function cancelOverwrite() {
    focusConfirmAfterCancel.current = true;
    entry.cancelPending();
  }

  const describedBy = entry.invalid ? `${POINTS_HINT_ID} ${POINTS_ERROR_ID}` : POINTS_HINT_ID;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        entry.submit();
      }}
    >
      <Stack gap="fields">
        <Input
          label={`Round ${round} points`}
          value={entry.raw}
          aria-invalid={entry.invalid}
          aria-describedby={describedBy}
          className="min-h-11"
          onValueChange={entry.edit}
        />
        <p id={POINTS_HINT_ID} className="text-sm text-text-muted">
          {POINTS_HINT}
        </p>
        {entry.invalid && <Alert id={POINTS_ERROR_ID} message={INVALID_POINTS_MESSAGE} />}
        {entry.failed && <Alert message={SAVE_FAILED_MESSAGE} />}
      </Stack>
      {!overwriteOpen && (
        <Button ref={confirmButton} type="submit" className="mt-6 min-h-11">
          Confirm score
        </Button>
      )}
      {entry.pending !== null && existingPoints !== null && (
        <OverwritePanel
          details={{ player, round, oldPoints: existingPoints, newPoints: entry.pending, totalAfter: totalAfter(entry.pending) }}
          onConfirm={entry.confirmPending}
          onCancel={cancelOverwrite}
        />
      )}
    </form>
  );
}
