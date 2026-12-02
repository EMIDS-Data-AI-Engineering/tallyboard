import { describe, expect, it } from "vitest";
import { savedGame } from "../../tests/support/savedGamesFixtures";
import { toSavedGameRow } from "./SavedGameCatalog";

describe("saved game row counts", () => {
  it("AC1 a readable row carries the roster length as players and the scored-round count", () => {
    const row = toSavedGameRow("game-a", savedGame({ id: "game-a", name: "Friday Rummy" }));

    expect(row).toMatchObject({ readable: true, players: 2, roundsScored: 2 });
  });

  it("AC1 a legacy game with no roster has 0 players and 0 scored rounds", () => {
    const row = toSavedGameRow("old", { id: "old", name: "Old", createdAt: "2026-01-05T12:00:00.000Z" });

    expect(row).toMatchObject({ readable: true, players: 0, roundsScored: 0 });
  });
});
