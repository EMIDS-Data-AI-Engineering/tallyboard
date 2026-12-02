import { useEffect, useRef } from "react";
import { Button } from "../components/Button";
import type { ScoreChange } from "../games/ScoreChange";
import { autoSavedMessage } from "./GameNotices";
import { useUndoWindow } from "./useUndoWindow";

export type UndoNoticeState = { kind: "saved" | "undone"; change: ScoreChange };

export const UNDO_FAILED_MESSAGE = "The score could not be undone. It stays as confirmed.";

interface UndoNoticeProps {
  notice: UndoNoticeState;
  /** The player's total after the change shown. */
  total: number;
  failed: boolean;
  /** When the game was last saved locally; shown here because this live region is the one the host hears. */
  savedAt?: Date;
  onUndo: () => void;
  onExpire: () => void;
}

function savedMessage({ player, round, recorded }: ScoreChange, total: number): string {
  return `Saved ${player}'s Round ${round} score: ${recorded}. Total ${total}.`;
}

function undoneMessage({ player, round, previous }: ScoreChange, total: number): string {
  const outcome = previous === null ? "was removed" : `is back to ${previous}`;
  return `Undone. ${player}'s Round ${round} score ${outcome}. Total ${total}.`;
}

/** A polite live region telling the scorekeeper what was saved, with an Undo while the window is open. */
export default function UndoNotice({ notice, total, failed, savedAt, onUndo, onExpire }: UndoNoticeProps) {
  const { change } = notice;
  const saved = notice.kind === "saved";
  const windowHandlers = useUndoWindow(change, saved, onExpire);
  const noticeRef = useRef<HTMLDivElement>(null);

  // The Undo button unmounts once the undo is done; keep keyboard focus in place on the notice.
  useEffect(() => {
    if (!saved) noticeRef.current?.focus();
  }, [saved]);

  return (
    <div
      ref={noticeRef}
      tabIndex={-1}
      role="status"
      aria-live="polite"
      {...windowHandlers}
      className="rounded-md border-2 border-secondary bg-accent-lilac p-4 text-text focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <p className="font-medium">{saved ? savedMessage(change, total) : undoneMessage(change, total)}</p>
      {savedAt && <p className="mt-1 text-sm text-text">{autoSavedMessage(savedAt)}</p>}
      {saved && (
        <Button
          variant="secondary"
          className="mt-3"
          onClick={onUndo}
          aria-label={`Undo ${change.player}'s Round ${change.round} score of ${change.recorded}`}
        >
          Undo
        </Button>
      )}
      {failed && (
        <p role="alert" className="mt-2 text-danger">
          {UNDO_FAILED_MESSAGE}
        </p>
      )}
    </div>
  );
}
