import { describe, expect, it } from "vitest";

const recordScoreModule = "./recordScore";
const advanceRoundModule = "./advanceRound";

describe("recordScore after advancing the round", () => {
  it("AC3 a score recorded after advancing is stored under the new round and earlier-round scores are untouched", async () => {
    const { recordScore } = await import(/* @vite-ignore */ recordScoreModule);
    const { advanceRound } = await import(/* @vite-ignore */ advanceRoundModule);
    const session = {
      id: "game-1",
      name: "Friday Rummy",
      createdAt: "2026-01-05T09:07:00.000Z",
      roster: ["Sofia"],
      scores: [{ player: "Sofia", round: 1, points: 3 }],
      completedAt: null,
      round: 1,
    };
    const advanced = advanceRound(session);

    const scored = recordScore(advanced, { player: "Sofia", round: advanced.round, points: 7 });

    expect(scored.scores).toEqual([
      { player: "Sofia", round: 1, points: 3 },
      { player: "Sofia", round: 2, points: 7 },
    ]);
  });
});
