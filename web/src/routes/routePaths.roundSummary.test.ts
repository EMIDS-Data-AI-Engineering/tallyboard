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
});
