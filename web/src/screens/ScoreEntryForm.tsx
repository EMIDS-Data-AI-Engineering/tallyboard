import { useState } from "react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Stack } from "../components/Stack";
import { parseInteger } from "../components/parseInteger";

export const INVALID_POINTS_MESSAGE = "Enter a whole number, such as 5 or -3.";
export const SAVE_FAILED_MESSAGE = "The score could not be saved. Check that browser storage is available and try again.";
const OVERWRITE_TITLE_ID = "overwrite-title";

export interface ScoreEntryFormProps {
  player: string;
  round: number;
  existingPoints: number | null;
  /** Total the player would have after the new value replaces the existing one. */
  totalAfter: (points: number) => number;
  /** Returns false when the score could not be saved. */
  onSave: (points: number) => boolean;
}

function OverwritePanel(props: { player: string; round: number; old: number; next: number; total: number; onYes: () => void; onCancel: () => void }) {
  return (
    <div role="group" aria-labelledby={OVERWRITE_TITLE_ID} className="mt-6 rounded-md border-2 border-primary bg-surface p-4">
      <p id={OVERWRITE_TITLE_ID} className="font-bold text-text">
        Overwrite existing score?
      </p>
      <p className="mt-2 text-text">
        {props.player} already has <strong>{props.old}</strong> for Round {props.round}. Saving will replace it with {props.next}. New total would be {props.total}.
      </p>
      <div className="mt-4 flex gap-4">
        <Button className="min-h-11" onClick={props.onYes}>
          Yes, overwrite
        </Button>
        <Button variant="secondary" className="min-h-11" onClick={props.onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

export default function ScoreEntryForm({ player, round, existingPoints, totalAfter, onSave }: ScoreEntryFormProps) {
  const [raw, setRaw] = useState(existingPoints === null ? "" : String(existingPoints));
  const [invalid, setInvalid] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState<number | null>(null);

  function save(points: number) {
    setPending(null);
    setFailed(!onSave(points));
  }

  function submit() {
    const points = parseInteger(raw.trim());
    setInvalid(points === null);
    setFailed(false);
    if (points === null) return;
    if (existingPoints !== null && existingPoints !== points) setPending(points);
    else save(points);
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <Stack gap="fields">
        <Input
          label={`Round ${round} points`}
          value={raw}
          aria-invalid={invalid}
          aria-describedby={invalid ? "points-error" : undefined}
          onValueChange={(value) => {
            setRaw(value);
            setPending(null);
          }}
        />
        {invalid && (
          <p id="points-error" role="alert" className="text-danger">
            {INVALID_POINTS_MESSAGE}
          </p>
        )}
        {failed && (
          <p role="alert" className="text-danger">
            {SAVE_FAILED_MESSAGE}
          </p>
        )}
      </Stack>
      {pending === null && (
        <Button type="submit" className="mt-6 min-h-11">
          Confirm score
        </Button>
      )}
      {pending !== null && existingPoints !== null && (
        <OverwritePanel
          player={player}
          round={round}
          old={existingPoints}
          next={pending}
          total={totalAfter(pending)}
          onYes={() => save(pending)}
          onCancel={() => setPending(null)}
        />
      )}
    </form>
  );
}
