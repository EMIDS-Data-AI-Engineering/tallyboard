import { useRef } from "react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Stack } from "../components/Stack";
import DeletePanel from "./DeletePanel";
import OverwritePanel from "./OverwritePanel";
import { useDeleteConfirmation } from "./useDeleteConfirmation";
import { useReturnFocus } from "./useReturnFocus";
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
  /** Total the player would have after the existing score is deleted. */
  totalAfterDelete: number;
  /** Returns false when the deletion could not be saved. */
  onDelete: () => boolean;
}

function Alert({ id, message }: { id?: string; message: string }) {
  return (
    <p id={id} role="alert" className="text-danger">
      {message}
    </p>
  );
}

export default function ScoreEntryForm({ player, round, existingPoints, totalAfter, onSave, totalAfterDelete, onDelete }: ScoreEntryFormProps) {
  const entry = useScoreEntry({ existingPoints, onSave });
  const removal = useDeleteConfirmation({ onDelete });
  const confirmButton = useRef<HTMLButtonElement>(null);
  const deleteButton = useRef<HTMLButtonElement>(null);
  const overwriteOpen = entry.pending !== null;
  const panelOpen = overwriteOpen || removal.open;
  const returnToConfirm = useReturnFocus(panelOpen, confirmButton);
  const returnToDelete = useReturnFocus(panelOpen, deleteButton);

  function cancelOverwrite() {
    returnToConfirm();
    entry.cancelPending();
  }

  function confirmOverwrite() {
    returnToConfirm();
    entry.confirmPending();
  }

  function confirmDelete() {
    returnToDelete();
    removal.confirm();
  }

  function cancelDelete() {
    returnToDelete();
    removal.close();
  }

  const describedBy = entry.invalid ? `${POINTS_HINT_ID} ${POINTS_ERROR_ID}` : POINTS_HINT_ID;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        removal.close();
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
          onValueChange={(value) => {
            removal.close();
            entry.edit(value);
          }}
        />
        <p id={POINTS_HINT_ID} className="text-sm text-text-muted">
          {POINTS_HINT}
        </p>
        {entry.invalid && <Alert id={POINTS_ERROR_ID} message={INVALID_POINTS_MESSAGE} />}
        {(entry.failed || removal.failed) && <Alert message={SAVE_FAILED_MESSAGE} />}
      </Stack>
      {!panelOpen && (
        <div className="mt-6 flex flex-wrap gap-4">
          <Button ref={confirmButton} type="submit" className="min-h-11 whitespace-nowrap">
            Confirm score
          </Button>
          {existingPoints !== null && (
            <Button ref={deleteButton} variant="secondary" className="min-h-11 whitespace-nowrap" onClick={removal.request}>
              Delete Round {round} score
            </Button>
          )}
        </div>
      )}
      {entry.pending !== null && existingPoints !== null && (
        <OverwritePanel
          details={{ player, round, oldPoints: existingPoints, newPoints: entry.pending, totalAfter: totalAfter(entry.pending) }}
          onConfirm={confirmOverwrite}
          onCancel={cancelOverwrite}
        />
      )}
      {removal.open && existingPoints !== null && (
        <DeletePanel
          details={{ player, round, oldPoints: existingPoints, totalAfter: totalAfterDelete }}
          onConfirm={confirmDelete}
          onCancel={cancelDelete}
        />
      )}
    </form>
  );
}
