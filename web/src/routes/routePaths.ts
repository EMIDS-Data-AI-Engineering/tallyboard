export const ROUTE_PATHS = Object.freeze({
  home: "/",
  createGame: "/games/new",
  savedGames: "/games",
  scoreboard: "/games/:gameId",
  addPlayers: "/games/:gameId/players",
  scoreEntry: "/games/:gameId/score",
  roundSummary: "/games/:gameId/rounds/:round",
  gameSummary: "/games/:gameId/summary",
  resumeGame: "/games/:gameId/resume",
  gameHistoryDetail: "/games/:gameId/history",
  playerRegistry: "/players",
  notFound: "*",
});

export function addPlayersPath(gameId: string): string {
  return fillGameId(ROUTE_PATHS.addPlayers, gameId);
}

function fillGameId(pattern: string, gameId: string): string {
  return pattern.replace(":gameId", encodeURIComponent(gameId));
}

export function scoreboardPath(gameId: string): string {
  return fillGameId(ROUTE_PATHS.scoreboard, gameId);
}

export const PLAYER_QUERY_PARAM = "player";

export function scoreEntryPath(gameId: string, player?: string): string {
  const path = fillGameId(ROUTE_PATHS.scoreEntry, gameId);
  return player === undefined ? path : `${path}?${PLAYER_QUERY_PARAM}=${encodeURIComponent(player)}`;
}

export function gameSummaryPath(gameId: string): string {
  return fillGameId(ROUTE_PATHS.gameSummary, gameId);
}
