import { describe, expect, it } from "vitest";

const resetGameModule = "./resetGame";

const ENDED_AT = "2026-01-05T10:00:00.000Z";
const scoredSession = {
  id: "game-1",
  name: "Friday Rummy",
  createdAt: "2026-01-05T09:07:00.000Z",
  roster: ["Sofia", "Jane Doe"],
  scores: [
    { player: "Sofia", round: 1, points: 3 },
    { player: "Jane Doe", round: 2, points: 5 },
  ],
  completedAt: null,
  round: 3,
};

describe("resetGame", () => {
  it("clears every score and returns to round 1", async () => {
    const { resetGame } = await import(/* @vite-ignore */ resetGameModule);

    const reset = resetGame(scoredSession);

    expect(reset.scores).toEqual([]);
    expect(reset.round).toBe(1);
  });

  it("keeps the id, name, roster and creation time and leaves the game active", async () => {
    const { resetGame } = await import(/* @vite-ignore */ resetGameModule);

    const reset = resetGame(scoredSession);

    expect(reset).toEqual({ ...scoredSession, scores: [], round: 1 });
    expect(reset.completedAt).toBeNull();
  });

  it("returns a new session and leaves its input unchanged", async () => {
    const { resetGame } = await import(/* @vite-ignore */ resetGameModule);
    const before = structuredClone(scoredSession);

    const reset = resetGame(scoredSession);

    expect(reset).not.toBe(scoredSession);
    expect(scoredSession).toEqual(before);
  });

  it("throws for a game that has already ended", async () => {
    const { resetGame } = await import(/* @vite-ignore */ resetGameModule);

    expect(() => resetGame({ ...scoredSession, completedAt: ENDED_AT })).toThrow();
  });
});
