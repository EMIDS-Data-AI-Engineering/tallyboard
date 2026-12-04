import { fireEvent, screen } from "@testing-library/react";
import { highestScoredRound, type GameSession } from "../../src/games/GameSession";
import { createInMemoryLocalStore } from "./inMemoryLocalStore";
import { renderAt, SAMPLE_GAME_ID, type SeededGameSessionStore } from "./routing";

const sessionStoreModule = "../../src/games/GameSessionStore";

export interface SeedScore {
  player: string;
  round: number;
  points: number;
}

export const ROSTER = ["Sofia", "Jane Doe"];

export function sessionWith(scores: SeedScore[] = [], completedAt: string | null = null, round = highestScoredRound(scores)) {
  return {
    id: SAMPLE_GAME_ID,
    name: "Friday Rummy",
    createdAt: "2026-01-05T09:07:00.000Z",
    roster: ROSTER,
    scores,
    completedAt,
    round,
  };
}

interface OpenOptions {
  round?: number;
  scores?: SeedScore[];
  completedAt?: string | null;
  failSaves?: boolean;
  /** Number of saves that succeed before every later save fails. */
  failSavesAfter?: number;
  /** Clock the game setup reads; defaults to the router helper's fixed time. */
  clock?: () => Date;
  /** Rewrites the stored session right after the first save, without counting as a save attempt. */
  afterFirstSave?: (saved: GameSession) => GameSession;
}

/** Opens a route of the seeded game; the session store records every save attempt. */
export async function openGameAt(
  path: string,
  { scores = [], completedAt = null, failSaves = false, failSavesAfter, round, clock, afterFirstSave }: OpenOptions = {},
) {
  const { createInMemoryGameSessionStore } = await import(/* @vite-ignore */ sessionStoreModule);
  const inMemory = createInMemoryGameSessionStore();
  inMemory.save(sessionWith(scores, completedAt, round));
  const saveAttempts: unknown[] = [];
  const sessionStore = {
    find: inMemory.find as (id: string) => GameSession | null,
    save: (session: unknown) => {
      saveAttempts.push(session);
      if (failSaves || (failSavesAfter !== undefined && saveAttempts.length > failSavesAfter)) throw new Error("storage is full");
      inMemory.save(session);
      if (afterFirstSave && saveAttempts.length === 1) inMemory.save(afterFirstSave(session as GameSession));
    },
  };
  const view = await renderAt(path, [], { store: createInMemoryLocalStore(), sessionStore, clock });
  return { ...view, sessionStore: sessionStore as SeededGameSessionStore, saveAttempts };
}

export const scoreboardUrl = `/games/${SAMPLE_GAME_ID}`;

export const undoButton = () => screen.getByRole("button", { name: /^undo\b/i });
export const queryUndoButton = () => screen.queryByRole("button", { name: /^undo\b/i });

interface CellTarget {
  player: string;
  round?: number;
}
let cellTarget: CellTarget = { player: "" };

/** Names the table cell the next typeIntoTarget call fills (round defaults to the player's latest round); returns the Scoreboard address to open. */
export function scoreCellTarget(player: string, round?: number) {
  cellTarget = { player, round };
  return scoreboardUrl;
}

const latestRoundOf = (player: string): number => {
  const rounds = screen.getAllByRole("textbox").map((input) => input.getAttribute("aria-label") ?? "");
  const mine = rounds.filter((label) => label.startsWith(`${player}, Round `)).map((label) => Number(label.split("Round ")[1]));
  return Math.max(...mine);
};

/** Types points into the targeted cell of the score table and leaves it, which saves the score. */
export function typeIntoTarget(points: number) {
  const { player, round = latestRoundOf(cellTarget.player) } = cellTarget;
  const cell = screen.getByRole("textbox", { name: `${player}, Round ${round}` });
  fireEvent.focus(cell);
  fireEvent.change(cell, { target: { value: String(points) } });
  fireEvent.blur(cell);
}
