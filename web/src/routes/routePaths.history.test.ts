import { describe, expect, it } from "vitest";

const routePathsModule = "./routePaths";

async function historyPathFor(gameId: string): Promise<string> {
  const { gameHistoryDetailPath } = await import(/* @vite-ignore */ routePathsModule);
  return gameHistoryDetailPath(gameId);
}

describe("gameHistoryDetailPath", () => {
  it("AC1 builds the history path for a game", async () => {
    expect(await historyPathFor("game-1")).toBe("/games/game-1/history");
  });

  it("AC1 URL-encodes the game id", async () => {
    expect(await historyPathFor("a b/c")).toBe("/games/a%20b%2Fc/history");
  });
});
