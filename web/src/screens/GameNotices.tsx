import type { GameSessionLoad } from "./loadGameSession";

export const GAME_ENDED_MESSAGE = "This game has ended.";
export const GAME_NOT_FOUND_MESSAGE = "Game not found.";
export const GAME_UNREADABLE_MESSAGE = "The game could not be loaded. Check that browser storage is available and try again.";

export function Notice({ message }: { message: string }) {
  return <p className="mb-4 text-text-muted">{message}</p>;
}

/** Renders the explanation for a game that could not be loaded; nothing when it was found. */
export function GameLoadProblem({ status }: { status: GameSessionLoad["status"] }) {
  if (status === "missing") return <Notice message={GAME_NOT_FOUND_MESSAGE} />;
  if (status === "unreadable") return <p role="alert" className="text-danger">{GAME_UNREADABLE_MESSAGE}</p>;
  return null;
}
