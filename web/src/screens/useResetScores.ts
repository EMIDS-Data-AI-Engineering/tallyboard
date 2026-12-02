import { useRef, useState, type RefObject } from "react";
import { resetGame } from "../games/resetGame";
import type { GameSession } from "../games/GameSession";
import { useGameSetup } from "../games/GameSetupContext";

export interface ResetScoresOptions {
  session: GameSession;
  onReset: (reset: GameSession) => void;
  onOpenChange: (open: boolean) => void;
}

/** State of the reset decision: failure of the last attempt, and the button that regains focus. */
export function useResetScores({ session, onReset, onOpenChange }: ResetScoresOptions) {
  const { store } = useGameSetup();
  const [failed, setFailed] = useState(false);
  const button: RefObject<HTMLButtonElement | null> = useRef<HTMLButtonElement>(null);

  function request() {
    setFailed(false);
    onOpenChange(true);
  }

  function cancel() {
    onOpenChange(false);
    button.current?.focus();
  }

  function confirm() {
    onOpenChange(false);
    try {
      const reset = resetGame(store.find(session.id) ?? session);
      store.save(reset);
      onReset(reset);
    } catch {
      setFailed(true);
      button.current?.focus();
    }
  }

  return { failed, button, request, cancel, confirm };
}
