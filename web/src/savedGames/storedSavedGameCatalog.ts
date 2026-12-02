import { GAME_KEY_PREFIX, gameIdOfKey } from "../games/GameSessionStore";
import type { LocalStore } from "../persistence/ports";
import { sortNewestFirst, toSavedGameRow, type SavedGameCatalog, type SavedGameRow } from "./SavedGameCatalog";

/** Lists the games found in local storage, which is the authoritative copy. */
export function createStoredSavedGameCatalog(local: LocalStore): SavedGameCatalog {
  const rowFor = (key: string): SavedGameRow => toSavedGameRow(gameIdOfKey(key) ?? key, readStored(local, key));
  const listSavedGames = () => sortNewestFirst(local.keys(GAME_KEY_PREFIX).map(rowFor));
  return {
    listSavedGames,
    countSavedGames: () => listSavedGamesOrNone(listSavedGames),
  };
}

function readStored(local: LocalStore, key: string): unknown {
  try {
    return local.read(key);
  } catch {
    return undefined;
  }
}

/** The Home screen only needs a count; a storage that cannot be listed counts as none rather than breaking Home. */
function listSavedGamesOrNone(list: () => SavedGameRow[]): number {
  try {
    return list().length;
  } catch {
    return 0;
  }
}
