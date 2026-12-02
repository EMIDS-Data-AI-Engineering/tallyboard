import { describe, expect, it } from "vitest";

const currentRoundModule = "./currentRound";
const recordScoreModule = "./recordScore";

const sessionInRound = (round: number, scores: { player: string; round: number; points: number }[] = []) => ({
  id: "game-1",
  name: "Friday Rummy",
  createdAt: "2026-01-05T09:07:00.000Z",
  roster: ["Sofia", "Jane Doe"],
  scores,
  completedAt: null,
  round,
});

async function roundOf(session: unknown) {
  const { currentRound } = await import(/* @vite-ignore */ currentRoundModule);
  return currentRound(session);
}

describe("currentRound", () => {
  it("is the stored round, even when it has no scores yet", async () => {
    expect(await roundOf(sessionInRound(1))).toBe(1);
    expect(await roundOf(sessionInRound(4, [{ player: "Sofia", round: 1, points: 3 }]))).toBe(4);
  });

  it("is not raised by scores recorded in a higher round than the stored one", async () => {
    expect(await roundOf(sessionInRound(2, [{ player: "Sofia", round: 5, points: 3 }]))).toBe(2);
  });

  it("AC1 recording the last player's score for a round leaves the round unchanged", async () => {
    const { recordScore } = await import(/* @vite-ignore */ recordScoreModule);
    const first = recordScore(sessionInRound(1), { player: "Sofia", round: 1, points: 3 });

    const last = recordScore(first, { player: "Jane Doe", round: 1, points: 5 });

    expect(await roundOf(last)).toBe(1);
    expect(last.round).toBe(1);
  });
});
