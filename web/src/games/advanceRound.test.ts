import { describe, expect, it } from "vitest";

const advanceRoundModule = "./advanceRound";

const activeSession = {
  id: "game-1",
  name: "Friday Rummy",
  createdAt: "2026-01-05T09:07:00.000Z",
  roster: ["Sofia", "Jane Doe"],
  scores: [{ player: "Sofia", round: 1, points: 3 }],
  completedAt: null,
  round: 1,
};

describe("advanceRound", () => {
  it("AC2 advances to the next round and returns a new session, leaving the input unchanged", async () => {
    const { advanceRound } = await import(/* @vite-ignore */ advanceRoundModule);

    const advanced = advanceRound(activeSession);

    expect(advanced.round).toBe(2);
    expect(advanced).not.toBe(activeSession);
    expect(activeSession.round).toBe(1);
    expect(advanced.scores).toEqual(activeSession.scores);
  });

  it("AC2 advances even when no player has scored the current round", async () => {
    const { advanceRound } = await import(/* @vite-ignore */ advanceRoundModule);

    expect(advanceRound({ ...activeSession, scores: [] }).round).toBe(2);
  });

  it("refuses to advance an ended game", async () => {
    const { advanceRound } = await import(/* @vite-ignore */ advanceRoundModule);

    expect(() => advanceRound({ ...activeSession, completedAt: "2026-01-05T10:00:00.000Z" })).toThrow();
  });
});
