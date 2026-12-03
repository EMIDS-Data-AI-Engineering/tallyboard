import { describe, expect, it } from "vitest";
import { savedGame } from "../../tests/support/savedGamesFixtures";

// Loaded at call time so a missing module fails the calling test only.
const roundsScoredModule = "./roundsScored";

describe("roundsScored", () => {
  it("AC1 is 0 when nothing has been scored", async () => {
    const { roundsScored } = await import(/* @vite-ignore */ roundsScoredModule);

    expect(roundsScored(savedGame({ id: "g", name: "G", scores: [] }))).toBe(0);
  });

  it("AC1 counts several scores in one round as one round", async () => {
    const { roundsScored } = await import(/* @vite-ignore */ roundsScoredModule);
    const scores = [{ player: "Sofia", round: 1, points: 1 }, { player: "Jane Doe", round: 1, points: 2 }];

    expect(roundsScored(savedGame({ id: "g", name: "G", scores }))).toBe(1);
  });

  it("AC1 counts only rounds that have a score when rounds have gaps", async () => {
    const { roundsScored } = await import(/* @vite-ignore */ roundsScoredModule);
    const scores = [{ player: "Sofia", round: 1, points: 1 }, { player: "Sofia", round: 3, points: 2 }];

    expect(roundsScored(savedGame({ id: "g", name: "G", scores }))).toBe(2);
  });
});
