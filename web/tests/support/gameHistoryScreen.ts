import { screen, within } from "@testing-library/react";
import { openWithAutoSave, type AutoSaveOptions } from "./autoSaveScreens";
import { NOON_JAN_5, savedGame } from "./savedGamesFixtures";
import type { SeedScore } from "./scoreEntryScreen";

export const GAME_ID = "game-1";
export const GAME_NAME = "Friday Rummy";
export const historyUrl = `/games/${GAME_ID}/history`;
export const GAME_KEY = `tallyboard.game:${GAME_ID}`;
export const ENDED_AT = "2026-01-05T10:00:00.000Z";
export const EXPECTED_INTRO = `${GAME_NAME} · 2026-01-05`;

/** Sofia 3 + 11 = 14, Jane Doe 5 + 8 = 13: every cell and total is a distinct number. */
export const TWO_ROUNDS: SeedScore[] = [
  { player: "Sofia", round: 1, points: 3 },
  { player: "Jane Doe", round: 1, points: 5 },
  { player: "Sofia", round: 2, points: 11 },
  { player: "Jane Doe", round: 2, points: 8 },
];

/** Round 3 is under way: Sofia has scored 20 in it, Jane Doe has not. */
export const THREE_ROUNDS_ONE_UNSCORED: SeedScore[] = [...TWO_ROUNDS, { player: "Sofia", round: 3, points: 20 }];

const base = (overrides: object) => ({ ...savedGame({ id: GAME_ID, name: GAME_NAME, createdAt: NOON_JAN_5 }), ...overrides });

export const endedGame = () => base({ scores: TWO_ROUNDS, round: 2, completedAt: ENDED_AT });
export const inProgressGame = () => base({ scores: THREE_ROUNDS_ONE_UNSCORED, round: 3, completedAt: null });
export const noScoresGame = () => base({ scores: [], round: 1, completedAt: null });

export const EIGHT_PLAYERS = ["Ann", "Ben", "Cy", "Di", "Ed", "Flo", "Gus", "Hal"];
export const eightPlayerGame = () =>
  base({
    roster: EIGHT_PLAYERS,
    scores: EIGHT_PLAYERS.map((player, index) => ({ player, round: 1, points: index + 1 })),
    round: 1,
    completedAt: ENDED_AT,
  });

/** Opens the Game History Detail route with the given stored game as the local copy. */
export function openGameHistory(game: { id: string }, options: Omit<AutoSaveOptions, "seed"> = {}) {
  return openWithAutoSave(historyUrl, { seed: [game], ...options });
}

export const historyTable = () => screen.getByRole("table");
/** The element with role=region that wraps the table, or null when the table is not inside one. */
export const scrollRegion = (): HTMLElement | null => historyTable().closest('[role="region"]');

/** Each row of the table as its cell texts, header row first. */
export const tableRowTexts = (): string[][] =>
  within(historyTable())
    .getAllByRole("row")
    .map((row) => Array.from(row.querySelectorAll("th,td")).map((cell) => cell.textContent?.trim() ?? ""));

const CORNER_HEADER = /^(round)?$/i;

/** The player column headers, in the order shown, without the corner header above the round labels. */
export const playerColumnNames = (): string[] =>
  within(historyTable())
    .getAllByRole("columnheader")
    .map((header) => header.textContent?.trim() ?? "")
    .filter((name) => !CORNER_HEADER.test(name));

/** Body rows only: every row after the header row. */
export const bodyRowTexts = (): string[][] => tableRowTexts().slice(1);
