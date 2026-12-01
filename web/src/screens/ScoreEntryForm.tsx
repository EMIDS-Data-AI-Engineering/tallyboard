import { useEffect, useRef } from "react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Stack } from "../components/Stack";
import OverwritePanel from "./OverwritePanel";
import { useScoreEntry } from "./useScoreEntry";

export const INVALID_POINTS_MESSAGE = "Enter a whole number, such as 5 or -3.";
export const SAVE_FAILED_MESSAGE = "The score could not be saved. Check that browser storage is available and try again.";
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

  const overwriteWasOpen = useRef(false);
  const overwriteOpen = entry.pending !== null;
  useEffect(() => {
    if (overwriteWasOpen.current && !overwriteOpen) confirmButton.current?.focus();
    overwriteWasOpen.current = overwriteOpen;
  }, [overwriteOpen]);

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
          aria-describedby={entry.invalid ? POINTS_ERROR_ID : undefined}
          onValueChange={entry.edit}
        />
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
          onCancel={entry.cancelPending}
        />
      )}
    </form>
  );
}
