import { useRef, useState, type RefObject } from "react";
import type { GameSession } from "../games/GameSession";
import type { SavedGameRow } from "../savedGames/SavedGameCatalog";
import { useReturnFocus } from "./useReturnFocus";

interface PendingOverwrite {
  session: GameSession;
  oldest: SavedGameRow;
}

export interface OldestGameOverwrite {
  pending: PendingOverwrite | null;
  open(pending: PendingOverwrite): void;
  /** Closes the warning and hands back what was pending. */
  proceed(): PendingOverwrite | null;
  cancel(): void;
  createButton: RefObject<HTMLButtonElement | null>;
}

/** Holds the session awaiting the user's decision to overwrite the oldest game. */
export function useOldestGameOverwrite(): OldestGameOverwrite {
  const [pending, setPending] = useState<PendingOverwrite | null>(null);
  const createButton = useRef<HTMLButtonElement>(null);
  const requestFocusReturn = useReturnFocus(pending !== null, createButton);
  return {
    pending,
    open: setPending,
    proceed() {
      setPending(null);
      return pending;
    },
    cancel() {
      requestFocusReturn();
      setPending(null);
    },
    createButton,
  };
}
