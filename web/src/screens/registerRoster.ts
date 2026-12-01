import type { PlayerRegistry } from "../playerRegistry/PlayerRegistry";
import type { SessionRoster } from "../gameSetup/sessionRoster";

/** registerPlayer is idempotent (case-insensitive), so returning players cause no writes. */
export function registerRoster(registry: PlayerRegistry, roster: SessionRoster): void {
  roster.forEach((name) => registry.registerPlayer(name));
}
