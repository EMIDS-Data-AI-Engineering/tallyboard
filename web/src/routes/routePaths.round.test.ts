import { describe, expect, it } from "vitest";

describe("scoreEntryPath with a round", () => {
  it("AC3 adds an encoded round parameter after the player", async () => {
    const { scoreEntryPath } = await import("./routePaths");

    expect(scoreEntryPath("game-1", "Jane Doe", 2)).toBe("/games/game-1/score?player=Jane%20Doe&round=2");
  });

  it("AC3 names the round query parameter", async () => {
    const { ROUND_QUERY_PARAM } = await import("./routePaths");

    expect(ROUND_QUERY_PARAM).toBe("round");
  });
});
