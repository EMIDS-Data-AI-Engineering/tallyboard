import { useEffect, useRef, useState } from "react";
import type { GameSession } from "../games/GameSession";
import { isGameActive } from "../games/completeGame";
import { hasGameStarted } from "../games/hasGameStarted";
import EndGameAction from "./EndGameAction";
import ResetScoresAction from "./ResetScoresAction";
import { STANDINGS_HEADING_ID } from "./scoreCellId";

type OpenDecision = "end" | "reset" | null;

interface ScoreboardActionsProps {
  session: GameSession;
  onReset: (reset: GameSession) => void;
}

/** End Game and Reset scores, with at most one confirmation open at a time. */
export default function ScoreboardActions({ session, onReset }: ScoreboardActionsProps) {
  const [open, setOpen] = useState<OpenDecision>(null);
  const focusRoundAfterReset = useRef(false);

  useEffect(() => {
    if (!focusRoundAfterReset.current) return;
    focusRoundAfterReset.current = false;
    document.getElementById(STANDINGS_HEADING_ID)?.focus();
  }, [session]);

  function decide(decision: Exclude<OpenDecision, null>) {
    return (confirming: boolean) => setOpen(confirming ? decision : null);
  }

  function reset(resetSession: GameSession) {
    focusRoundAfterReset.current = true;
    onReset(resetSession);
  }

  if (!isGameActive(session)) return null;
  return (
    <div className="flex flex-col gap-4">
      <EndGameAction session={session} confirming={open === "end"} onConfirmingChange={decide("end")} />
      {hasGameStarted(session) && (
        <ResetScoresAction
          session={session}
          confirming={open === "reset"}
          onConfirmingChange={decide("reset")}
          onReset={reset}
        />
      )}
    </div>
  );
}
