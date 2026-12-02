import { useState } from "react";
import { advanceRound } from "../games/advanceRound";
import type { GameSession } from "../games/GameSession";
import { useGameSetup } from "../games/GameSetupContext";

/** Advances and saves the round; a failed save leaves the session untouched and flags the failure. */
export function useAdvanceRound(session: GameSession, onAdvanced: (session: GameSession) => void) {
  const { store } = useGameSetup();
  const [failed, setFailed] = useState(false);

  function advance() {
    try {
      const advanced = advanceRound(session);
      store.save(advanced);
      setFailed(false);
      onAdvanced(advanced);
    } catch {
      setFailed(true);
    }
  }

  return { advance, failed };
}
