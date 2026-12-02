import { describe, expect, it } from "vitest";
import { gamesNumbered } from "../../tests/support/savedGameLimit";
import { sortNewestFirst, toSavedGameRow } from "./SavedGameCatalog";

const limitModule = "./savedGameLimit";

const rowsOf = (count: number) => sortNewestFirst(gamesNumbered(count).map((game) => toSavedGameRow(game.id, game)));

describe("savedGameLimit", () => {
  it("allows five saved games", async () => {
    const { SAVED_GAME_LIMIT } = await import(/* @vite-ignore */ limitModule);

    expect(SAVED_GAME_LIMIT).toBe(5);
  });

  it("is not at the limit below five games", async () => {
    const { isAtSavedGameLimit } = await import(/* @vite-ignore */ limitModule);

    expect([0, 1, 4].map((count) => isAtSavedGameLimit(rowsOf(count)))).toEqual([false, false, false]);
  });

  it("is at the limit with five or more games", async () => {
    const { isAtSavedGameLimit } = await import(/* @vite-ignore */ limitModule);

    expect([5, 7].map((count) => isAtSavedGameLimit(rowsOf(count)))).toEqual([true, true]);
  });

  it("finds the game with the earliest creation date as the oldest", async () => {
    const { oldestSavedGame } = await import(/* @vite-ignore */ limitModule);

    expect(oldestSavedGame(rowsOf(5))).toMatchObject({ id: "game-1" });
  });

  it("counts an unreadable game as the oldest", async () => {
    const { oldestSavedGame } = await import(/* @vite-ignore */ limitModule);
    const rows = sortNewestFirst([...rowsOf(4), toSavedGameRow("broken", "{broken")]);

    expect(oldestSavedGame(rows)).toEqual({ readable: false, id: "broken" });
  });

  it("keeps the newest five rows", async () => {
    const { visibleSavedGames } = await import(/* @vite-ignore */ limitModule);

    expect(visibleSavedGames(rowsOf(7)).map((row: { id: string }) => row.id)).toEqual(["game-7", "game-6", "game-5", "game-4", "game-3"]);
  });

  it("keeps every row when there are fewer than five", async () => {
    const { visibleSavedGames } = await import(/* @vite-ignore */ limitModule);

    expect(visibleSavedGames(rowsOf(3))).toHaveLength(3);
  });
});
