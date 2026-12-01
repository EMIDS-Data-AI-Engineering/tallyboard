import { describe, expect, it } from "vitest";

const routePathsModule = "./routePaths";

async function pathFor(gameId: string, player?: string) {
  const { scoreEntryPath } = await import(/* @vite-ignore */ routePathsModule);
  return scoreEntryPath(gameId, player);
}

describe("scoreEntryPath", () => {
  it("AC1 appends the encoded player name as a query", async () => {
    expect(await pathFor("game-1", "Jane Doe & Co")).toBe("/games/game-1/score?player=Jane%20Doe%20%26%20Co");
  });
});
