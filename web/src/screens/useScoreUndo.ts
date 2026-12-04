import { useState } from "react";
import type { GameSession } from "../games/GameSession";
import { useGameSetup } from "../games/GameSetupContext";
import { restoreScore } from "../games/restoreScore";
import type { ScoreChange } from "../games/ScoreChange";
import type { UndoNoticeState } from "./UndoNotice";

/** Holds the undo notice for the Scoreboard and applies an undo to the session. */
export function useScoreUndo(session: GameSession, onSessionChange: (session: GameSession) => void) {
  const { store } = useGameSetup();
  const [notice, setNotice] = useState<UndoNoticeState | null>(null);
  const [failed, setFailed] = useState(false);

  function undo() {
    if (notice === null) return;
    try {
      const restored = restoreScore(session, notice.change);
      store.save(restored);
      onSessionChange(restored);
      setFailed(false);
      setNotice({ kind: "undone", change: notice.change });
    } catch {
      setFailed(true);
    }
  }

  function showSaved(change: ScoreChange) {
    setFailed(false);
    setNotice({ kind: "saved", change });
  }

  return { notice, failed, undo, showSaved, closeNotice: () => setNotice(null) };
}
