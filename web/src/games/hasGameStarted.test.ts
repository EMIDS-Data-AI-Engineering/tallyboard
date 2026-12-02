import { describe, expect, it } from "vitest";
import { hasGameStarted } from "./hasGameStarted";

const SCORE = { player: "Sofia", round: 1, points: 3 };

describe("hasGameStarted", () => {
  it("is not started in round 1 with no scores", () => {
    expect(hasGameStarted({ round: 1, scores: [] })).toBe(false);
  });

  it("is started once any score exists", () => {
    expect(hasGameStarted({ round: 1, scores: [SCORE] })).toBe(true);
  });

  it("is started above round 1 even with no scores", () => {
    expect(hasGameStarted({ round: 2, scores: [] })).toBe(true);
  });
});
