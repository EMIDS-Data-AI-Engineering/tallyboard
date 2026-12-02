import { fireEvent, screen } from "@testing-library/react";
import { highestScoredRound, type GameSession } from "../../src/games/GameSession";
import type { LocalStore } from "../../src/persistence/ports";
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
  /** Session-scoped store of dismissed round prompts; pass one store to several renders to share it. */
  promptDismissals?: LocalStore;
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
  { scores = [], completedAt = null, failSaves = false, failSavesAfter, round, clock, afterFirstSave, promptDismissals = createInMemoryLocalStore() }: OpenOptions = {},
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
  const view = await renderAt(path, [], { store: createInMemoryLocalStore(), sessionStore, promptDismissals, clock });
  return { ...view, sessionStore: sessionStore as SeededGameSessionStore, saveAttempts, promptDismissals };
}

export const scoreEntryUrl = (player: string, round?: number) =>
  `/games/${SAMPLE_GAME_ID}/score?player=${encodeURIComponent(player)}${round === undefined ? "" : `&round=${round}`}`;
export const scoreboardUrl = `/games/${SAMPLE_GAME_ID}`;

export const pointsInput = () => screen.getByLabelText(/points|score/i, { selector: "input" }) as HTMLInputElement;
export const confirmButton = () => screen.getByRole("button", { name: /confirm/i });

export const undoButton = () => screen.getByRole("button", { name: /^undo\b/i });
export const queryUndoButton = () => screen.queryByRole("button", { name: /^undo\b/i });
export const roundCell = (player: string, round: number) =>
  screen.getByRole("link", { name: new RegExp(`^Edit ${player}'s Round ${round} score, `) });

/** Types points on the open Score Entry screen and confirms, answering the overwrite panel when it appears. */
export function confirmPoints(points: number) {
  fireEvent.change(pointsInput(), { target: { value: String(points) } });
  fireEvent.click(confirmButton());
  const overwrite = screen.queryByRole("button", { name: "Yes, overwrite" });
  if (overwrite) fireEvent.click(overwrite);
}
