import type { SessionRoster } from "../gameSetup/sessionRoster";
import { createGameSession, withRoster } from "../games/GameSession";
import type { GameSetup } from "../games/GameSetupContext";
import { defaultGameName } from "../games/defaultGameName";

/**
 * Saves the confirmed roster on the game. A game opened by its address alone has no stored
 * session yet, so one is created for it. Store failures propagate to the caller.
 */
export function confirmSessionRoster({ store, clock }: GameSetup, gameId: string, roster: SessionRoster): void {
  const session = store.find(gameId) ?? createGameSession({ id: gameId, name: defaultGameName(clock()), clock });
  store.save(withRoster(session, roster));
}
