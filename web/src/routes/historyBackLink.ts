import { gameHistoryDetailPath, HISTORY_ORIGIN, HISTORY_ORIGIN_QUERY_PARAM, ROUTE_PATHS } from "./routePaths";

export interface BackLink {
  label: string;
  to: string;
}

const BACK_TO_GAME_HISTORY: BackLink = { label: "Back to Game History", to: ROUTE_PATHS.gameHistory };
const BACK_TO_SAVED_GAMES: BackLink = { label: "Back to Saved Games", to: ROUTE_PATHS.savedGames };

/** Where the detail view's Back link goes: Game History when opened from it, otherwise Saved Games. */
export function backLinkFor(search: string): BackLink {
  const origin = new URLSearchParams(search).get(HISTORY_ORIGIN_QUERY_PARAM);
  return origin === HISTORY_ORIGIN ? BACK_TO_GAME_HISTORY : BACK_TO_SAVED_GAMES;
}

export function gameHistoryListDetailPath(gameId: string): string {
  return `${gameHistoryDetailPath(gameId)}?${HISTORY_ORIGIN_QUERY_PARAM}=${HISTORY_ORIGIN}`;
}
