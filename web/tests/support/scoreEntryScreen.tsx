import { screen } from "@testing-library/react";
import type { GameSession } from "../../src/games/GameSession";
import type { LocalStore } from "../../src/persistence/ports";
import { createInMemoryLocalStore } from "./inMemoryLocalStore";
import { renderAt, SAMPLE_GAME_ID } from "./routing";

const sessionStoreModule = "../../src/games/GameSessionStore";

export interface SeedScore {
  player: string;
  round: number;
  points: number;
}

export const ROSTER = ["Sofia", "Jane Doe"];

const highestRound = (scores: SeedScore[]) => scores.reduce((highest, entry) => Math.max(highest, entry.round), 1);

export function sessionWith(scores: SeedScore[] = [], completedAt: string | null = null, round = highestRound(scores)) {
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
}

/** Opens a route of the seeded game; the session store records every save attempt. */
export async function openGameAt(
  path: string,
  { scores = [], completedAt = null, failSaves = false, round, promptDismissals = createInMemoryLocalStore() }: OpenOptions = {},
) {
  const { createInMemoryGameSessionStore } = await import(/* @vite-ignore */ sessionStoreModule);
  const inMemory = createInMemoryGameSessionStore();
  inMemory.save(sessionWith(scores, completedAt, round));
  const saveAttempts: unknown[] = [];
  const sessionStore = {
    find: inMemory.find as (id: string) => GameSession | null,
    save: (session: unknown) => {
      saveAttempts.push(session);
      if (failSaves) throw new Error("storage is full");
      inMemory.save(session);
    },
  };
  const view = await renderAt(path, [], { store: createInMemoryLocalStore(), sessionStore, promptDismissals });
  return { ...view, sessionStore, saveAttempts, promptDismissals };
}

export const scoreEntryUrl = (player: string) => `/games/${SAMPLE_GAME_ID}/score?player=${encodeURIComponent(player)}`;
export const scoreboardUrl = `/games/${SAMPLE_GAME_ID}`;

export const pointsInput = () => screen.getByLabelText(/points|score/i, { selector: "input" }) as HTMLInputElement;
export const confirmButton = () => screen.getByRole("button", { name: /confirm/i });
