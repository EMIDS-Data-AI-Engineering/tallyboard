import { useEffect, useRef, type KeyboardEvent } from "react";
import { Button } from "../components/Button";
import type { ScoreChange } from "../games/ScoreChange";
import { autoSavedMessage } from "./GameNotices";
import { STANDINGS_HEADING_ID } from "./scoreCellId";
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

function savedMessage({ player, round, previous, recorded }: ScoreChange, total: number): string {
  if (recorded === null) return `Cleared ${player}'s Round ${round} score (was ${previous}). Total ${total}.`;
  return `Saved ${player}'s Round ${round} score: ${recorded}. Total ${total}.`;
}

function undoneMessage({ player, round, previous }: ScoreChange, total: number): string {
  const outcome = previous === null ? "was removed" : `is back to ${previous}`;
  return `Undone. ${player}'s Round ${round} score ${outcome}. Total ${total}.`;
}

function undoLabel({ player, round, recorded }: ScoreChange): string {
  return recorded === null ? `Undo clearing ${player}'s Round ${round} score` : `Undo ${player}'s Round ${round} score of ${recorded}`;
}

/** What the screen reader announces for this notice; spoken by the screen's LiveRegion. */
export function undoAnnouncement({ kind, change }: UndoNoticeState, total: number): string {
  return kind === "saved" ? savedMessage(change, total) : undoneMessage(change, total);
}

/** Visible box telling the scorekeeper what was saved, with an Undo while the window is open. Escape dismisses it. */

export default function UndoNotice({ notice, total, failed, savedAt, onUndo, onExpire }: UndoNoticeProps) {
  const { change } = notice;
  const saved = notice.kind === "saved";
  const windowHandlers = useUndoWindow(change, saved, onExpire);
  const noticeRef = useRef<HTMLDivElement>(null);

  // The Undo button unmounts once the undo is done; keep keyboard focus in place on the notice.
  useEffect(() => {
    if (!saved) noticeRef.current?.focus();
  }, [saved]);

  function dismissOnEscape(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Escape") return;
    onExpire();
    document.getElementById(STANDINGS_HEADING_ID)?.focus();
  }

  return (
    <div
      ref={noticeRef}
      tabIndex={-1}
      onKeyDown={dismissOnEscape}
      {...windowHandlers}
      className="rounded-md border-2 border-secondary bg-accent-lilac p-4 text-text focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <p className="font-medium">{undoAnnouncement(notice, total)}</p>
      {savedAt && <p className="mt-1 text-sm text-text">{autoSavedMessage(savedAt)}</p>}
      {saved && (
        <Button
          variant="secondary"
          className="mt-3"
          onClick={onUndo}
          aria-label={undoLabel(change)}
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
