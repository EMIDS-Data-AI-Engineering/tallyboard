import { describe, expect, it } from "vitest";

describe("scoreboardCellPath", () => {
  it("AC5 adds an encoded player and round to the Scoreboard path", async () => {
    const { scoreboardCellPath } = await import("./routePaths");

    expect(scoreboardCellPath("game-1", "Jane Doe", 2)).toBe("/games/game-1?player=Jane%20Doe&round=2");
  });

  it("AC3 names the round query parameter", async () => {
    const { ROUND_QUERY_PARAM } = await import("./routePaths");

    expect(ROUND_QUERY_PARAM).toBe("round");
  });
});
