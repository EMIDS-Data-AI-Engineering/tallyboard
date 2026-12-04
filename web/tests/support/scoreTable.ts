import { fireEvent, screen, within } from "@testing-library/react";
import { openGameAt, scoreboardUrl, type SeedScore } from "./scoreEntryScreen";

export const SOFIA_TEN_JANE_FOUR: SeedScore[] = [
  { player: "Sofia", round: 1, points: 10 },
  { player: "Jane Doe", round: 1, points: 4 },
];

export const openScoreboard = (scores: SeedScore[] = [], completedAt: string | null = null, options: { failSavesAfter?: number } = {}) =>
  openGameAt(scoreboardUrl, { scores, completedAt, ...options });

export const scoreCell = (player: string, round: number) =>
  screen.getByRole("textbox", { name: `${player}, Round ${round}` }) as HTMLInputElement;

export const queryScoreCell = (player: string, round: number) =>
  screen.queryByRole("textbox", { name: `${player}, Round ${round}` }) as HTMLInputElement | null;

/** Types into a cell and leaves it, the way a host scores without a Save button. */
export function typeScore(player: string, round: number, text: string) {
  const cell = scoreCell(player, round);
  fireEvent.focus(cell);
  fireEvent.change(cell, { target: { value: text } });
  fireEvent.blur(cell);
}

export const rowOf = (player: string) =>
  screen.getByRole("rowheader", { name: new RegExp(`^${player}`) }).closest("tr") as HTMLElement;

/** The Total column is the last cell of the player's row. */
export const totalOf = (player: string) => {
  const cells = within(rowOf(player)).getAllByRole("cell");
  return cells[cells.length - 1].textContent?.trim();
};

export const startRoundButton = (round: number) => screen.queryByRole("button", { name: `Start round ${round}` });

/** The text shown next to a cell when its content was refused. */
export function cellErrorText(player: string, round: number) {
  const describedBy = scoreCell(player, round).getAttribute("aria-describedby");
  return describedBy ? (document.getElementById(describedBy)?.textContent ?? "") : "";
}

/** The player's Total cell when it shows exactly this total; null otherwise. */
export function totalCell(player: string, total: number): HTMLElement | null {
  const row = screen.queryByRole("rowheader", { name: new RegExp(`^${player}\\b`) })?.closest("tr");
  if (!row) return null;
  const cells = within(row as HTMLElement).getAllByRole("cell");
  const last = cells[cells.length - 1];
  return last.textContent?.trim() === String(total) ? last : null;
}
