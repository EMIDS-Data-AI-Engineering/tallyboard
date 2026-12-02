import type { LocalStore } from "../persistence/ports";

const keyFor = (gameId: string) => `tallyboard.roundPromptDismissed:${gameId}`;

export function isPromptDismissed(store: LocalStore, gameId: string, round: number): boolean {
  try {
    return store.read(keyFor(gameId)) === round;
  } catch {
    return false;
  }
}

/** Remembers the dismissal for this browser session; an unwritable store only costs the memory, never the game. */
export function dismissPrompt(store: LocalStore, gameId: string, round: number): void {
  try {
    store.write(keyFor(gameId), round);
  } catch {
    // The caller also hides the prompt for the current view.
  }
}
