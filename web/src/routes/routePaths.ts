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
  return ROUTE_PATHS.addPlayers.replace(":gameId", encodeURIComponent(gameId));
}

export function scoreboardPath(gameId: string): string {
  return ROUTE_PATHS.scoreboard.replace(":gameId", encodeURIComponent(gameId));
}

export function scoreEntryPath(gameId: string): string {
  return ROUTE_PATHS.scoreEntry.replace(":gameId", encodeURIComponent(gameId));
}
