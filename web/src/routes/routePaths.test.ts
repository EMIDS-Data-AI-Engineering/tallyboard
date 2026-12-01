import { describe, expect, it } from "vitest";

const routePathsModule = "./routePaths";
const routerPackage = "react-router-dom";

async function loadPaths(): Promise<Record<string, string>> {
  const { ROUTE_PATHS } = await import(/* @vite-ignore */ routePathsModule);
  return ROUTE_PATHS;
}

describe("ROUTE_PATHS", () => {
  it("defines a unique path for every named route", async () => {
    const paths = Object.values(await loadPaths());

    expect(paths.length).toBeGreaterThanOrEqual(12);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("makes every path absolute except the catch-all", async () => {
    const paths = Object.values(await loadPaths());

    for (const path of paths) {
      expect(path === "*" || path.startsWith("/")).toBe(true);
    }
  });

  it("builds concrete urls for parameterised paths", async () => {
    const { generatePath } = await import(/* @vite-ignore */ routerPackage);
    const paths = await loadPaths();

    expect(generatePath(paths.scoreboard, { gameId: "game-1" })).toBe("/games/game-1");
    expect(generatePath(paths.roundSummary, { gameId: "game-1", round: "2" })).toBe(
      "/games/game-1/rounds/2",
    );
  });
});

describe("addPlayersPath", () => {
  it("fills in the game id", async () => {
    const { addPlayersPath } = await import(/* @vite-ignore */ routePathsModule);

    expect(addPlayersPath("game-1")).toBe("/games/game-1/players");
  });

  it("URL-encodes the game id", async () => {
    const { addPlayersPath } = await import(/* @vite-ignore */ routePathsModule);

    expect(addPlayersPath("a/b c")).toBe("/games/a%2Fb%20c/players");
  });
});

describe("scoreboardPath and scoreEntryPath", () => {
  it("fill in the game id", async () => {
    const { scoreboardPath, scoreEntryPath } = await import(/* @vite-ignore */ routePathsModule);

    expect(scoreboardPath("game-1")).toBe("/games/game-1");
    expect(scoreEntryPath("game-1")).toBe("/games/game-1/score");
  });

  it("URL-encode the game id", async () => {
    const { scoreboardPath, scoreEntryPath } = await import(/* @vite-ignore */ routePathsModule);

    expect(scoreboardPath("a/b c")).toBe("/games/a%2Fb%20c");
    expect(scoreEntryPath("a/b c")).toBe("/games/a%2Fb%20c/score");
  });
});
