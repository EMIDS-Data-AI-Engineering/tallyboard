import { parseGameSession } from "../games/GameSession";
import { isGameActive } from "../games/completeGame";
import { playerStandings, type PlayerStanding } from "../games/playerStandings";
import { roundsScored } from "../games/roundsScored";

export interface ReadableSavedGame {
  readable: true;
  id: string;
  name: string;
  createdAt: string;
  active: boolean;
  round: number;
  players: number;
  roundsScored: number;
  /** Each roster player's final total, in roster order. */
  standings: PlayerStanding[];
}

export interface UnreadableSavedGame {
  readable: false;
  id: string;
}

export type SavedGameRow = ReadableSavedGame | UnreadableSavedGame;

export interface SavedGameCatalog {
  countSavedGames(): number;
  /** Newest first; a game whose stored copy cannot be read is listed as unreadable. */
  listSavedGames(): SavedGameRow[];
}

/** Reads one stored game into a row; a copy that cannot be parsed becomes an unreadable row. */
export function toSavedGameRow(id: string, stored: unknown): SavedGameRow {
  try {
    const session = parseGameSession(stored);
    return {
      readable: true,
      id,
      name: session.name,
      createdAt: session.createdAt,
      active: isGameActive(session),
      round: session.round,
      players: session.roster.length,
      roundsScored: roundsScored(session),
      standings: playerStandings(session),
    };
  } catch {
    return { readable: false, id };
  }
}

/** Newest readable games first; unreadable ones, which have no date, last. */
export function sortNewestFirst(rows: readonly SavedGameRow[]): SavedGameRow[] {
  const readable = rows.filter((row): row is ReadableSavedGame => row.readable);
  const unreadable = rows.filter((row) => !row.readable);
  return [...readable.sort((first, second) => second.createdAt.localeCompare(first.createdAt)), ...unreadable];
}

export function inMemorySavedGameCatalog(games: readonly unknown[]): SavedGameCatalog {
  const rows = (): SavedGameRow[] =>
    sortNewestFirst(games.flatMap((game) => (hasId(game) ? [toSavedGameRow(game.id, game)] : [])));
  return { countSavedGames: () => games.length, listSavedGames: rows };
}

function hasId(game: unknown): game is { id: string } {
  return typeof game === "object" && game !== null && typeof (game as { id?: unknown }).id === "string";
}
