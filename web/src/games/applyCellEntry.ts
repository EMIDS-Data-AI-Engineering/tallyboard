import { parseInteger } from "../components/parseInteger";
import type { GameSession } from "./GameSession";
import { existingScore } from "./existingScore";
import { recordScore } from "./recordScore";
import { removeScore } from "./removeScore";
import type { ScoreChange } from "./ScoreChange";

export interface CellEntry {
  readonly player: string;
  readonly round: number;
  readonly text: string;
}

export type CellEntryResult =
  | { kind: "unchanged" }
  | { kind: "invalid"; message: string }
  | { kind: "saved" | "cleared"; session: GameSession; change: ScoreChange };

export const NOT_A_WHOLE_NUMBER_MESSAGE = "Enter a whole number, for example 12 or -3.";

function changeFor(entry: CellEntry, previous: number | null, recorded: number | null, now: Date): ScoreChange {
  return { player: entry.player, round: entry.round, previous, recorded, confirmedAt: now.toISOString() };
}

function clearCell(session: GameSession, entry: CellEntry, previous: number | null, now: Date): CellEntryResult {
  if (previous === null) return { kind: "unchanged" };
  const cleared = removeScore(session, entry);
  return { kind: "cleared", session: cleared, change: changeFor(entry, previous, null, now) };
}

/** Applies what the host typed into one score cell: save, clear, refuse or leave as is. */
export function applyCellEntry(session: GameSession, entry: CellEntry, now: Date): CellEntryResult {
  const previous = existingScore(session, entry.player, entry.round);
  if (entry.text === "") return clearCell(session, entry, previous, now);
  const points = parseInteger(entry.text);
  if (points === null) return { kind: "invalid", message: NOT_A_WHOLE_NUMBER_MESSAGE };
  if (points === previous) return { kind: "unchanged" };
  const saved = recordScore(session, { player: entry.player, round: entry.round, points });
  return { kind: "saved", session: saved, change: changeFor(entry, previous, points, now) };
}
