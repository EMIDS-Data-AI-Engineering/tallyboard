import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { GameSession } from "../games/GameSession";
import { useGameSetup } from "../games/GameSetupContext";
import { restoreScore } from "../games/restoreScore";
import { isScoreChange, remainingUndoTime } from "../games/ScoreChange";
import { scoreboardPath } from "../routes/routePaths";
import type { UndoNoticeState } from "./UndoNotice";

/** The change Score Entry handed over, if it is well formed and its window is still open. */
function openingNotice(state: unknown, now: Date): UndoNoticeState | null {
  return isScoreChange(state) && remainingUndoTime(state, now) > 0 ? { kind: "saved", change: state } : null;
}

/** Holds the undo notice for the Scoreboard and applies an undo to the session. */
export function useScoreUndo(session: GameSession, onSessionChange: (session: GameSession) => void) {
  const { store, clock } = useGameSetup();
  const navigate = useNavigate();
  const location = useLocation();
  const [notice, setNotice] = useState(() => openingNotice(location.state, clock()));
  const [failed, setFailed] = useState(false);

  function undo() {
    if (notice === null) return;
    try {
      const restored = restoreScore(session, notice.change);
      store.save(restored);
      onSessionChange(restored);
      setFailed(false);
      setNotice({ kind: "undone", change: notice.change });
      navigate(scoreboardPath(session.id), { replace: true, state: null });
    } catch {
      setFailed(true);
    }
  }

  return { notice, failed, undo, closeNotice: () => setNotice(null) };
}
