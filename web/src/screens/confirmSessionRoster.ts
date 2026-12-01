import { defaultGameName } from "../games/defaultGameName";
import { createGameSession, withRoster } from "../games/GameSession";
import type { GameSetup } from "../games/GameSetupContext";
import type { SessionRoster } from "../gameSetup/sessionRoster";

/** Saves the roster on the game's session, creating the session when none is stored yet. Throws when it cannot be saved. */
export function confirmSessionRoster(setup: GameSetup, gameId: string, roster: SessionRoster): void {
  const { store, clock } = setup;
  const session = store.find(gameId) ?? createGameSession({ id: gameId, name: defaultGameName(clock()), clock });
  store.save(withRoster(session, roster));
}
