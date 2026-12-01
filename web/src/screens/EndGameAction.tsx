import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { completeGame } from "../games/completeGame";
import type { GameSession } from "../games/GameSession";
import { useGameSetup } from "../games/GameSetupContext";
import { gameSummaryPath } from "../routes/routePaths";

interface EndGameActionProps {
  session: GameSession;
}

const now = () => new Date();

export default function EndGameAction({ session }: EndGameActionProps) {
  const { store } = useGameSetup();
  const navigate = useNavigate();
  const [failed, setFailed] = useState(false);

  function endGame() {
    try {
      store.save(completeGame(session, now));
    } catch {
      setFailed(true);
      return;
    }
    navigate(gameSummaryPath(session.id));
  }

  return (
    <div>
      <Button variant="danger" className="min-h-11" onClick={endGame}>
        End Game
      </Button>
      {failed && (
        <p role="alert" className="mt-2 text-danger">
          The game could not be ended. Check that browser storage is available and try again.
        </p>
      )}
    </div>
  );
}
