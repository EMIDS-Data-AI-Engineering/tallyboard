import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { completeGame } from "../games/completeGame";
import type { GameSession } from "../games/GameSession";
import { useGameSetup } from "../games/GameSetupContext";
import { gameSummaryPath } from "../routes/routePaths";

export default function EndGameAction({ session }: { session: GameSession }) {
  const { store, clock } = useGameSetup();
  const navigate = useNavigate();
  const [failed, setFailed] = useState(false);

  function endGame() {
    try {
      store.save(completeGame(session, clock));
    } catch {
      setFailed(true);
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
      <Button variant="danger" className="min-h-11" onClick={endGame}>
        End Game
      </Button>
    </div>
  );
}
