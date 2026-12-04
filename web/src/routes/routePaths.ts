export const ROUTE_PATHS = Object.freeze({
  home: "/",
  createGame: "/games/new",
  savedGames: "/games",
  gameHistory: "/history",
  scoreboard: "/games/:gameId",
  addPlayers: "/games/:gameId/players",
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

export function resumeGamePath(gameId: string): string {
  return fillGameId(ROUTE_PATHS.resumeGame, gameId);
}

export function gameHistoryDetailPath(gameId: string): string {
  return fillGameId(ROUTE_PATHS.gameHistoryDetail, gameId);
}

export const PLAYER_QUERY_PARAM = "player";

export const ROUND_QUERY_PARAM = "round";

export function scoreboardCellPath(gameId: string, player: string, round: number): string {
  const query = `${PLAYER_QUERY_PARAM}=${encodeURIComponent(player)}&${ROUND_QUERY_PARAM}=${round}`;
  return `${scoreboardPath(gameId)}?${query}`;
}

export function gameSummaryPath(gameId: string): string {
  return fillGameId(ROUTE_PATHS.gameSummary, gameId);
}

export function roundSummaryPath(gameId: string, round: number): string {
  return fillGameId(ROUTE_PATHS.roundSummary, gameId).replace(":round", String(round));
}

export const HISTORY_ORIGIN_QUERY_PARAM = "from";

export const HISTORY_ORIGIN = "history";
