import { PersistenceError } from "../persistence/persistenceError";
import type { LocalStore } from "../persistence/ports";
import type { PlayerRegistry } from "./PlayerRegistry";
import { addOrReuseName, replaceName, sortNames } from "./registryEntries";

export const PLAYER_REGISTRY_STORAGE_KEY = "tallyboard.player-registry.v1";

function isNameList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function readNames(local: LocalStore): string[] {
  const stored = local.read(PLAYER_REGISTRY_STORAGE_KEY);
  if (stored === null) {
    return [];
  }
  if (!isNameList(stored)) {
    throw new PersistenceError("local-read-failed", "The stored player registry has an unexpected shape.");
  }
  return stored;
}

export function createStoredPlayerRegistry(local: LocalStore): PlayerRegistry {
  return {
    listPlayers: () => sortNames(readNames(local)).map((name) => ({ name })),
    registerPlayer(rawName) {
      const { names, name, created } = addOrReuseName(readNames(local), rawName);
      if (created) {
        local.write(PLAYER_REGISTRY_STORAGE_KEY, names);
      }
      return { player: { name }, created };
    },
    renamePlayer(from, rawTo) {
      local.write(PLAYER_REGISTRY_STORAGE_KEY, replaceName(readNames(local), from, rawTo));
    },
  };
}
