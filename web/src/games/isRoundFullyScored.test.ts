import { describe, expect, it } from "vitest";

const fullyScoredModule = "./isRoundFullyScored";
const unscoredModule = "./unscoredPlayers";

const sessionOf = (roster: string[], scores: { player: string; round: number; points: number }[], round = 1) => ({
  id: "game-1",
  name: "Friday Rummy",
  createdAt: "2026-01-05T09:07:00.000Z",
  roster,
  scores,
  completedAt: null,
  round,
});

describe("isRoundFullyScored", () => {
  it("AC1 is true when every roster player has a score for the current round", async () => {
    const { isRoundFullyScored } = await import(/* @vite-ignore */ fullyScoredModule);
    const scores = [
      { player: "Sofia", round: 1, points: 3 },
      { player: "Jane Doe", round: 1, points: 5 },
    ];

    expect(isRoundFullyScored(sessionOf(["Sofia", "Jane Doe"], scores))).toBe(true);
  });

  it("AC1 is false when any roster player is unscored for the current round, even if they scored an earlier round", async () => {
    const { isRoundFullyScored } = await import(/* @vite-ignore */ fullyScoredModule);
    const scores = [
      { player: "Sofia", round: 2, points: 3 },
      { player: "Jane Doe", round: 1, points: 5 },
    ];

    expect(isRoundFullyScored(sessionOf(["Sofia", "Jane Doe"], scores, 2))).toBe(false);
  });

  it("AC1 is false for an empty roster", async () => {
    const { isRoundFullyScored } = await import(/* @vite-ignore */ fullyScoredModule);

    expect(isRoundFullyScored(sessionOf([], []))).toBe(false);
  });
});

describe("unscoredPlayers", () => {
  it("unscoredPlayers lists roster players without a current-round score, in roster order", async () => {
    const { unscoredPlayers } = await import(/* @vite-ignore */ unscoredModule);
    const scores = [
      { player: "Jane Doe", round: 2, points: 5 },
      { player: "Sofia", round: 1, points: 3 },
    ];

    expect(unscoredPlayers(sessionOf(["Sofia", "Jane Doe", "Max Roe"], scores, 2))).toEqual(["Sofia", "Max Roe"]);
  });
});
