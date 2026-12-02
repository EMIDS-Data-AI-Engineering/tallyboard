import { describe, expect, it } from "vitest";

const recordScoreModule = "./recordScore";

describe("playerStandings after a score is replaced", () => {
  it("AC3 cumulative total reflects the replaced value without double counting", async () => {
    const { recordScore } = await import(/* @vite-ignore */ recordScoreModule);
    const { playerStandings } = await import("./playerStandings");
    const session = {
      id: "game-1",
      name: "Friday Rummy",
      createdAt: "2026-01-05T09:07:00.000Z",
      roster: ["Sofia"],
      scores: [
        { player: "Sofia", round: 1, points: 10 },
        { player: "Sofia", round: 2, points: 5 },
      ],
      completedAt: null,
      round: 2,
    };

    const updated = recordScore(session, { player: "Sofia", round: 2, points: -3 });

    expect(playerStandings(updated)).toEqual([{ player: "Sofia", total: 7 }]);
  });
});
