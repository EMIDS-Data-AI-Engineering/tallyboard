import type { SyncFailureReason } from "../games/saveStatus";
import type { ReadableSavedGame, SavedGameRow } from "../savedGames/SavedGameCatalog";
import { SAVED_GAME_LIMIT } from "../savedGames/savedGameLimit";
import { savedTimeLabel } from "./savedTimeLabel";
import type { RestoredGameLoad } from "./useRestoredGameSession";

export const GAME_ENDED_MESSAGE = "This game has ended.";
export const GAME_NOT_ENDED_MESSAGE = "This game has not ended yet.";
export const GAME_NOT_FOUND_MESSAGE = "Game not found.";
export const GAME_UNREADABLE_MESSAGE = "The game could not be loaded. Check that browser storage is available and try again.";

export const NOT_SAVED_MESSAGE = "This change was not saved. Check that browser storage is available and has space, then try again.";
export const SYNC_FAILED_MESSAGE = "Saved on this device, but the backup copy could not be updated.";
export const SYNC_UNCONFIGURED_MESSAGE = "Saved on this device, but backup sync is not configured.";
export const RESTORED_FROM_BACKUP_MESSAGE = "Restored from the backup copy.";
export const BACKUP_UNAVAILABLE_MESSAGE = "The game could not be loaded and no usable backup copy was found. The copy on this device was left unchanged.";
export const SAVED_GAME_UNREADABLE_MESSAGE = "This saved game could not be read.";
export const SAVED_GAMES_UNREADABLE_MESSAGE = "Saved games could not be listed. Check that browser storage is available and try again.";
export const NO_SAVED_GAMES_MESSAGE = "No saved games yet.";
export const CREATE_NEW_GAME_LABEL = "Create New Game";
export const RESUME_LABEL = "Resume";
export const VIEW_HISTORY_LABEL = "View History";

const countLabel = (count: number, noun: string): string => `${count} ${noun}${count === 1 ? "" : "s"}`;

export const playerCountLabel = (count: number): string => countLabel(count, "player");

export const roundCountLabel = (count: number): string => countLabel(count, "round");

export const resultsSavedMessage = (gameName: string): string =>
  `${gameName} is saved on this device. You can find it under Saved Games.`;

export const autoSavedMessage = (savedAt: Date): string => `Saved ${savedTimeLabel(savedAt)}`;

export const saveSyncFailedMessage = (reason: SyncFailureReason): string =>
  reason === "unconfigured" ? SYNC_UNCONFIGURED_MESSAGE : SYNC_FAILED_MESSAGE;

export const savedGameStateLabel = ({ active, round }: ReadableSavedGame): string => (active ? `Active (Round ${round})` : "Ended");

export const OLDEST_GAME_OVERWRITE_TITLE = "Replace the oldest saved game?";

const describeOldestGame = (game: SavedGameRow): string =>
  game.readable ? `"${game.name}" (${game.active ? "in progress" : "ended"})` : "an unreadable saved game";

export const oldestGameWarning = (game: SavedGameRow): string =>
  `The limit of ${SAVED_GAME_LIMIT} saved games has been reached. Saving this one means ${describeOldestGame(game)}, the oldest, will be overwritten.`;

export function Notice({ message }: { message: string }) {
  return <p className="mb-4 text-text-muted">{message}</p>;
}

/** Renders the explanation for a game that could not be loaded; nothing when it was found. */
export function GameLoadProblem({ status }: { status: RestoredGameLoad["status"] }) {
  if (status === "restored") return <p role="status" className="mb-4 text-text-muted">{RESTORED_FROM_BACKUP_MESSAGE}</p>;
  if (status === "restore-unavailable") return <p role="alert" className="text-danger">{BACKUP_UNAVAILABLE_MESSAGE}</p>;
  if (status === "missing") return <Notice message={GAME_NOT_FOUND_MESSAGE} />;
  if (status === "unreadable") return <p role="alert" className="text-danger">{GAME_UNREADABLE_MESSAGE}</p>;
  return null;
}

export const DISMISS_LABEL = "Dismiss";

export const resumeRoundCompleteMessage = (round: number): string => `Session restored. Round ${round} is complete.`;

export const resumeRoundPartialMessage = (round: number, players: readonly string[]): string =>
  `Session restored. Round ${round}: ${players.join(", ")} still to score.`;

export const RESUME_NOT_STARTED_MESSAGE = "Session restored. Round 1 has not started.";

export const COMPLETED_LABEL = "Completed";
export const FINAL_TOTAL_LABEL = "Final total";
export const TOTAL_SO_FAR_LABEL = "Total so far";
export const NO_SCORES_MESSAGE = "No scores were entered.";
export const HISTORY_ROUND_COLUMN_LABEL = "Round";
export const EXPORT_CSV_LABEL = "Export CSV";
export const EXPORT_CSV_FAILED_MESSAGE = "The CSV file could not be downloaded. Check that downloads are allowed in this browser and try again.";

export const notCompletedMessage = (round: number): string =>
  `This game was not completed. It is still in progress (Round ${round}).`;

export const historyIntro = (gameName: string, dateLabel: string): string => `${gameName} · ${dateLabel}`;

export const historyTableCaption = (gameName: string): string => `Round-by-round scores for ${gameName}`;

export const historyRoundLabel = (round: number): string => `Round ${round}`;

export const HISTORY_REGION_LABEL = "Round-by-round scores";

export const GAME_HISTORY_TITLE = "Game History";
export const GAME_HISTORY_INTRO = `Completed games, newest first. Up to ${SAVED_GAME_LIMIT} are kept.`;
export const NO_COMPLETED_GAMES_MESSAGE = "No completed games yet.";
export const VIEW_DETAILS_LABEL = "View details";
export const GAME_HISTORY_ACTION_LABEL = "Game History";
export const PLAYER_TOTALS_LABEL = "Final totals";

export const playerTotalLabel = (player: string, total: number): string => `${player}: ${total}`;
