import { describe, expect, it } from "vitest";

// Loaded at call time so a missing module fails the calling test only.
const historyPathModule = "./savedGameHistoryPath";
const row = (overrides: object) => ({ readable: true, id: "game-1", name: "G", createdAt: "2026-01-05T12:00:00.000Z", active: true, round: 3, players: 2, roundsScored: 2, ...overrides });

describe("savedGameHistoryPath", () => {
  it("AC1 sends an ended game to its Game History Detail", async () => {
    const { savedGameHistoryPath } = await import(/* @vite-ignore */ historyPathModule);

    expect(savedGameHistoryPath(row({ active: false }))).toBe("/games/game-1/history");
  });

  it("AC1 sends an active game in round 3 to its Game History Detail", async () => {
    const { savedGameHistoryPath } = await import(/* @vite-ignore */ historyPathModule);

    expect(savedGameHistoryPath(row({ active: true, round: 3 }))).toBe("/games/game-1/history");
  });

  it("AC4 URL-encodes the game id", async () => {
    const { savedGameHistoryPath } = await import(/* @vite-ignore */ historyPathModule);

    expect(savedGameHistoryPath(row({ id: "a b/c", active: false }))).toBe("/games/a%20b%2Fc/history");
  });
});
