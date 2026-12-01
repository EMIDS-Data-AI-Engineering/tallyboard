import { PersistenceError } from "../persistence/persistenceError";
import type { PlayerRegistry, RegisteredPlayer } from "../playerRegistry/PlayerRegistry";

export interface PlayerLoad {
  players: readonly RegisteredPlayer[];
  failed: boolean;
}

export function loadPlayers(registry: PlayerRegistry): PlayerLoad {
  try {
    return { players: registry.listPlayers(), failed: false };
  } catch (failure) {
    if (failure instanceof PersistenceError) {
      return { players: [], failed: true };
    }
    throw failure;
  }
}
