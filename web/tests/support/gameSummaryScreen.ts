import { fireEvent, screen, within } from "@testing-library/react";
import { SAMPLE_GAME_ID } from "./routing";
import { openGameAt, scoreboardUrl, type SeedScore } from "./scoreEntryScreen";

export const gameSummaryUrl = `/games/${SAMPLE_GAME_ID}/summary`;
export const ENDED_AT = "2026-01-05T10:00:00.000Z";

/** Sofia 3, Jane Doe 5: Jane Doe leads although Sofia is first on the roster. */
export const JANE_LEADS: SeedScore[] = [
  { player: "Sofia", round: 1, points: 3 },
  { player: "Jane Doe", round: 1, points: 5 },
];

export const TIED_AT_FOUR: SeedScore[] = [
  { player: "Sofia", round: 1, points: 4 },
  { player: "Jane Doe", round: 1, points: 4 },
];

export function openGameSummary(options: Parameters<typeof openGameAt>[1] = {}) {
  return openGameAt(gameSummaryUrl, { completedAt: ENDED_AT, ...options });
}

/** Opens the Scoreboard of a running game, taps End Game and answers the confirmation. */
export async function endGameFromScoreboard(options: Parameters<typeof openGameAt>[1] = {}) {
  const view = await openGameAt(scoreboardUrl, options);
  fireEvent.click(screen.getByRole("button", { name: "End Game" }));
  fireEvent.click(screen.getByRole("button", { name: "End game" }));
  return view;
}

export const finalStandingsRegion = () => screen.getByRole("region", { name: /final standings/i });

/** Each body row of a table as its cell texts. */
export const bodyRowTexts = (region: HTMLElement) =>
  within(region)
    .getAllByRole("row")
    .slice(1)
    .map((row) => Array.from(row.querySelectorAll("th,td")).map((cell) => cell.textContent?.trim() ?? ""));
