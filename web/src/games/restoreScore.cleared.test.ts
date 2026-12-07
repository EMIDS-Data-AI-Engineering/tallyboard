import { describe, expect, it } from "vitest";
import type { GameSession } from "./GameSession";
import { restoreScore } from "./restoreScore";

const CLEARED_SESSION: GameSession = {
  id: "game-1",
  name: "Friday Rummy",
  createdAt: "2026-01-05T09:07:00.000Z",
  roster: ["Sofia"],
  scores: [],
  completedAt: null,
  round: 1,
};
const CLEARED_CHANGE = { player: "Sofia", round: 1, previous: 12, recorded: null, confirmedAt: "2026-01-05T09:08:00.000Z" };

describe("restoreScore after a cleared cell", () => {
  it("D1 puts the cleared points back", () => {
    const restored = restoreScore(CLEARED_SESSION, CLEARED_CHANGE);

    expect(restored.scores).toEqual([{ player: "Sofia", round: 1, points: 12 }]);
  });

  it("D1 refuses when the slot was scored again", () => {
    const scoredAgain = { ...CLEARED_SESSION, scores: [{ player: "Sofia", round: 1, points: 3 }] };

    expect(() => restoreScore(scoredAgain, CLEARED_CHANGE)).toThrow(/no longer/);
  });
});
