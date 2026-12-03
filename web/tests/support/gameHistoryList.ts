import { screen, within } from "@testing-library/react";
import { openWithAutoSave, type AutoSaveOptions } from "./autoSaveScreens";
import { completedGame, NOON_JAN_5, NOON_JAN_6, NOON_JAN_7, savedGame } from "./savedGamesFixtures";
import type { SeedScore } from "./scoreEntryScreen";

export const HISTORY_LIST_URL = "/history";
export const NO_COMPLETED_GAMES = "No completed games yet.";

/** Sofia 14, Jane Doe 13. */
export const SOFIA_AHEAD: SeedScore[] = [
  { player: "Sofia", round: 1, points: 3 },
  { player: "Jane Doe", round: 1, points: 5 },
  { player: "Sofia", round: 2, points: 11 },
  { player: "Jane Doe", round: 2, points: 8 },
];

/** Sofia 7, Jane Doe 21. */
export const JANE_AHEAD: SeedScore[] = [
  { player: "Sofia", round: 1, points: 7 },
  { player: "Jane Doe", round: 1, points: 21 },
];

export const oldestCompleted = () => completedGame({ id: "g-old", name: "Monday Hearts", createdAt: NOON_JAN_5, scores: SOFIA_AHEAD });
export const middleCompleted = () => completedGame({ id: "g-mid", name: "Tuesday Spades", createdAt: NOON_JAN_6, scores: JANE_AHEAD });
export const newestCompleted = () => completedGame({ id: "g-new", name: "Wednesday Canasta", createdAt: NOON_JAN_7, scores: SOFIA_AHEAD });
export const activeGame = () => savedGame({ id: "g-active", name: "Still Playing", createdAt: NOON_JAN_7, scores: JANE_AHEAD });

export const openHistoryList = (seed: unknown[], options: Omit<AutoSaveOptions, "seed"> = {}) =>
  openWithAutoSave(HISTORY_LIST_URL, { seed: seed as AutoSaveOptions["seed"], ...options });

export const entryNames = (): string[] => screen.queryAllByRole("heading", { level: 2 }).map((heading) => heading.textContent?.trim() ?? "");

/** The nearest ancestor of the game's heading that also holds its View details link. */
export function entryOf(name: string): HTMLElement {
  let node: HTMLElement | null = screen.getByRole("heading", { level: 2, name });
  while (node && within(node).queryAllByRole("link", { name: /view details/i }).length === 0) node = node.parentElement;
  if (!node) throw new Error(`No entry with a View details link for ${name}`);
  return node;
}

export const totalsOf = (name: string): string[] =>
  within(entryOf(name)).getAllByRole("listitem").map((item) => item.textContent?.trim() ?? "");
