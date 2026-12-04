import type { ChangeEvent, KeyboardEvent } from "react";
import { scoreCellId } from "./scoreCellId";

const INPUT_CLASSES =
  "min-h-11 w-20 rounded-md border-2 border-text-muted bg-surface px-2 text-right font-mono text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus aria-[invalid=true]:border-danger";

interface ScoreTableCellProps {
  player: string;
  round: number;
  value: string;
  error: string | undefined;
  onChange: (text: string) => void;
  onCommit: (text: string) => void;
  onEnter: (text: string) => void;
}

/** One editable score cell: saves when the host leaves it or presses Enter. */
export default function ScoreTableCell({ player, round, value, error, onChange, onCommit, onEnter }: ScoreTableCellProps) {
  const id = scoreCellId(player, round);
  const errorId = `${id}-error`;

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    onEnter(event.currentTarget.value);
  }

  return (
    <td className="px-2 py-1 align-top">
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-label={`${player}, Round ${round}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={INPUT_CLASSES}
        value={value}
        onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value)}
        onBlur={(event) => onCommit(event.currentTarget.value)}
        onKeyDown={handleKeyDown}
      />
      {error && (
        <p id={errorId} role="alert" className="mt-1 max-w-24 text-sm text-danger">
          {error}
        </p>
      )}
    </td>
  );
}
