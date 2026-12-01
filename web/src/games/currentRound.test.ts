import { describe, expect, it } from "vitest";

const currentRoundModule = "./currentRound";

async function roundOf(scores: { player: string; round: number; points: number }[]) {
  const { currentRound } = await import(/* @vite-ignore */ currentRoundModule);
  return currentRound({ scores });
}

describe("currentRound", () => {
  it("AC1 current round is 1 with no scores", async () => {
    expect(await roundOf([])).toBe(1);
  });

  it("AC1 current round is the highest round already scored", async () => {
    const scores = [
      { player: "Sofia", round: 1, points: 3 },
      { player: "Sofia", round: 3, points: 4 },
      { player: "Jane Doe", round: 2, points: 5 },
    ];

    expect(await roundOf(scores)).toBe(3);
  });

  it("does not advance automatically once every player has scored", async () => {
    const scores = [
      { player: "Sofia", round: 1, points: 3 },
      { player: "Jane Doe", round: 1, points: 5 },
    ];

    expect(await roundOf(scores)).toBe(1);
  });
});
