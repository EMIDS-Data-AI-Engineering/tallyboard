import { describe, expect, it } from "vitest";

const routePathsModule = "./routePaths";

async function paths() {
  return await import(/* @vite-ignore */ routePathsModule);
}

describe("round summary paths", () => {
  it("AC1 builds the summary path for a round", async () => {
    expect((await paths()).roundSummaryPath("game-1", 2)).toBe("/games/game-1/rounds/2");
  });

  it("AC1 URL-encodes the game id", async () => {
    expect((await paths()).roundSummaryPath("a b/c", 1)).toBe("/games/a%20b%2Fc/rounds/1");
  });

  it("AC2 builds an edit path that returns to the summary", async () => {
    expect((await paths()).summaryEditPath("game-1", "Jane Doe", 2)).toBe("/games/game-1/score?player=Jane%20Doe&round=2&return=summary");
  });

  it("AC2 names the return parameter and value", async () => {
    const { RETURN_QUERY_PARAM, SUMMARY_RETURN } = await paths();
    expect([RETURN_QUERY_PARAM, SUMMARY_RETURN]).toEqual(["return", "summary"]);
  });
});
