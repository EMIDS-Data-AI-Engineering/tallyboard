import { describe, expect, it } from "vitest";
import type { GameSession } from "../games/GameSession";

// Loaded at call time so a missing module fails the calling test only.
const requestedRoundModule = "./requestedRound";
const sessionAtRound = (round: number): GameSession => ({
  id: "game-1",
  name: "Friday Rummy",
  createdAt: "2026-01-05T09:07:00.000Z",
  roster: ["Sofia"],
  scores: [],
  completedAt: null,
  round,
});
const query = (search: string) => new URLSearchParams(search);

describe("requestedRound", () => {
  it.each([["1", 1], ["2", 2], ["3", 3]])("AC3 accepts round %s of a game in round 3", async (value, expected) => {
    const { requestedRound } = await import(/* @vite-ignore */ requestedRoundModule);

    expect(requestedRound(query(`player=Sofia&round=${value}`), sessionAtRound(3))).toBe(expected);
  });

  it("AC3 falls back to the current round when no round is requested", async () => {
    const { requestedRound } = await import(/* @vite-ignore */ requestedRoundModule);

    expect(requestedRound(query("player=Sofia"), sessionAtRound(3))).toBe(3);
  });

  it.each([["zero", "0"], ["negative", "-1"], ["a future round", "4"], ["text", "abc"], ["a fraction", "1.5"], ["empty", ""]])(
    "AC3 falls back to the current round for %s",
    async (_label, value) => {
      const { requestedRound } = await import(/* @vite-ignore */ requestedRoundModule);

      expect(requestedRound(query(`round=${value}`), sessionAtRound(3))).toBe(3);
    },
  );
});
