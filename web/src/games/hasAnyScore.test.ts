import { describe, expect, it } from "vitest";

// Loaded at call time so a missing module fails the calling test only.
const hasAnyScoreModule = "./hasAnyScore";
const SCORE = { player: "Sofia", round: 1, points: 3 };

describe("hasAnyScore", () => {
  it("AC10 is false without scores even after the round advanced and true once any score exists", async () => {
    const { hasAnyScore } = await import(/* @vite-ignore */ hasAnyScoreModule);

    expect(hasAnyScore({ round: 1, scores: [] })).toBe(false);
    expect(hasAnyScore({ round: 3, scores: [] })).toBe(false);
    expect(hasAnyScore({ round: 1, scores: [SCORE] })).toBe(true);
  });
});
