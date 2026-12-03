import { describe, expect, it } from "vitest";
import { activeGame, middleCompleted, newestCompleted, oldestCompleted } from "../../tests/support/gameHistoryList";
import { completedGame, NOON_JAN_5 } from "../../tests/support/savedGamesFixtures";
import { inMemorySavedGameCatalog, type SavedGameRow } from "./SavedGameCatalog";

const rowsOf = (...games: unknown[]): SavedGameRow[] => inMemorySavedGameCatalog(games).listSavedGames();
const namesOf = (rows: readonly unknown[]) => rows.map((row) => (row as { name: string }).name);

const historyModule = "./completedGameHistory";

async function history(rows: SavedGameRow[]) {
  const { completedGameHistory } = await import(/* @vite-ignore */ historyModule);
  return completedGameHistory(rows);
}

describe("completedGameHistory", () => {
  it("AC1 keeps only readable completed games, newest first by createdAt", async () => {
    const rows = rowsOf(oldestCompleted(), activeGame(), newestCompleted(), middleCompleted());

    expect(namesOf(await history(rows))).toEqual(["Wednesday Canasta", "Tuesday Spades", "Monday Hearts"]);
  });

  it("AC2 completed games are filtered before the five-game limit, so in-progress games do not take a slot", async () => {
    const inProgress = [1, 2, 3, 4, 5].map((n) => ({ ...activeGame(), id: `active-${n}`, createdAt: `2026-02-0${n}T12:00:00.000Z` }));

    const result = await history(rowsOf(...inProgress, oldestCompleted(), middleCompleted()));

    expect(namesOf(result)).toEqual(["Tuesday Spades", "Monday Hearts"]);
  });

  it("AC2 keeps at most the five newest completed games", async () => {
    const seven = [1, 2, 3, 4, 5, 6, 7].map((n) => completedGame({ id: `done-${n}`, name: `Game ${n}`, createdAt: `2026-03-0${n}T12:00:00.000Z` }));

    expect(namesOf(await history(rowsOf(...seven)))).toEqual(["Game 7", "Game 6", "Game 5", "Game 4", "Game 3"]);
  });

  it("AC2 returns every game when fewer than five are completed, and nothing when none is", async () => {
    expect(await history(rowsOf(oldestCompleted(), middleCompleted()))).toHaveLength(2);
    expect(await history(rowsOf(activeGame()))).toEqual([]);
    expect(await history([])).toEqual([]);
  });

  it("AC2 skips an unreadable stored game without failing", async () => {
    const rows = rowsOf(oldestCompleted(), { id: "broken", name: 42 });

    expect(rows.some((row) => !row.readable)).toBe(true);
    expect(namesOf(await history(rows))).toEqual(["Monday Hearts"]);
  });

  it("AC1 keeps each game's final totals with it", async () => {
    const [entry] = await history(rowsOf(completedGame({ id: "x", name: "X", createdAt: NOON_JAN_5 })));

    expect(entry).toMatchObject({ standings: [{ player: "Sofia", total: 5 }, { player: "Jane Doe", total: 3 }] });
  });
});
