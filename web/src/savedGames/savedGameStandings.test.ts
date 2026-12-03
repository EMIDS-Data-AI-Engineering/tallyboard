import { describe, expect, it } from "vitest";
import { SOFIA_AHEAD } from "../../tests/support/gameHistoryList";
import { savedGame } from "../../tests/support/savedGamesFixtures";
import { toSavedGameRow } from "./SavedGameCatalog";

const standingsOf = (scores: Parameters<typeof savedGame>[0]["scores"]) =>
  (toSavedGameRow("g", savedGame({ id: "g", name: "G", scores })) as { standings?: unknown }).standings;

describe("saved game row standings", () => {
  it("AC1 a readable row carries each roster player's final total in roster order", () => {
    expect(standingsOf(SOFIA_AHEAD)).toEqual([
      { player: "Sofia", total: 14 },
      { player: "Jane Doe", total: 13 },
    ]);
  });

  it("AC1 a player with no scores totals 0", () => {
    expect(standingsOf([{ player: "Jane Doe", round: 1, points: 4 }])).toEqual([
      { player: "Sofia", total: 0 },
      { player: "Jane Doe", total: 4 },
    ]);
  });
});
