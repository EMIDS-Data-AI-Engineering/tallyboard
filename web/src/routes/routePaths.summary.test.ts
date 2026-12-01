import { describe, expect, it } from "vitest";

const routePathsModule = "./routePaths";

async function summaryPathFor(gameId: string): Promise<string> {
  const { gameSummaryPath } = await import(/* @vite-ignore */ routePathsModule);
  return gameSummaryPath(gameId);
}

describe("gameSummaryPath", () => {
  it("builds the summary path for a game", async () => {
    expect(await summaryPathFor("game-1")).toBe("/games/game-1/summary");
  });

  it("URL-encodes the game id", async () => {
    expect(await summaryPathFor("a b/c")).toBe("/games/a%20b%2Fc/summary");
  });
});
