import { describe, expect, it } from "vitest";
import type { GameSession } from "./GameSession";

// Loaded at call time so a missing module fails the calling test only.
const roundsPlayedModule = "./roundsPlayed";
const sessionAtRound = (round: number): GameSession => ({
  id: "game-1",
  name: "Friday Rummy",
  createdAt: "2026-01-05T09:07:00.000Z",
  roster: ["Sofia"],
  scores: [],
  completedAt: null,
  round,
});

describe("roundsPlayed", () => {
  it("AC4 lists only round 1 for a new game", async () => {
    const { roundsPlayed } = await import(/* @vite-ignore */ roundsPlayedModule);

    expect(roundsPlayed(sessionAtRound(1))).toEqual([1]);
  });

  it("AC4 table columns cover rounds 1 to the current round", async () => {
    const { roundsPlayed } = await import(/* @vite-ignore */ roundsPlayedModule);

    expect(roundsPlayed(sessionAtRound(4))).toEqual([1, 2, 3, 4]);
  });
});
