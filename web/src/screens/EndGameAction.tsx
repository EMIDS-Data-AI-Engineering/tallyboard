import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { completeGame, isGameActive } from "../games/completeGame";
import type { GameSession } from "../games/GameSession";
import { useGameSetup } from "../games/GameSetupContext";
import { gameSummaryPath } from "../routes/routePaths";
import ConfirmationPanel from "./ConfirmationPanel";

const CONFIRMATION_TITLE_ID = "end-game-title";

interface EndGameActionProps {
  session: GameSession;
  /** Lets a parent keep one confirmation open at a time; the action keeps its own state when left out. */
  confirming?: boolean;
  onConfirmingChange?: (confirming: boolean) => void;
}

export default function EndGameAction({ session, confirming: controlled, onConfirmingChange }: EndGameActionProps) {
  const { store, clock } = useGameSetup();
  const navigate = useNavigate();
  const [ownConfirming, setOwnConfirming] = useState(false);
  const confirming = controlled ?? ownConfirming;
  const setConfirming = onConfirmingChange ?? setOwnConfirming;
  const [failed, setFailed] = useState(false);
  const endGameButton = useRef<HTMLButtonElement>(null);

  function cancel() {
    setConfirming(false);
    endGameButton.current?.focus();
  }

  function endGame() {
    try {
      const stored = store.find(session.id);
      if (stored === null || isGameActive(stored)) store.save(completeGame(stored ?? session, clock));
    } catch {
      setConfirming(false);
      setFailed(true);
      endGameButton.current?.focus();
      return;
    }
    navigate(gameSummaryPath(session.id));
  }

  return (
    <div>
      {failed && (
        <p role="alert" className="mb-2 text-danger">
          The game could not be ended. Check that browser storage is available and try again.
        </p>
      )}
      <Button ref={endGameButton} variant="danger" className="min-h-11" onClick={() => setConfirming(true)}>
        End Game
      </Button>
      {confirming && (
        <ConfirmationPanel
          titleId={CONFIRMATION_TITLE_ID}
          title="End this game?"
          confirmLabel="End game"
          initialFocus="cancel"
          onConfirm={endGame}
          onCancel={cancel}
        >
          Scores can no longer be changed after the game ends.
        </ConfirmationPanel>
      )}
    </div>
  );
}
