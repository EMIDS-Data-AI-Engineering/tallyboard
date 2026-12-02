import { describe, expect, it } from "vitest";
import { gamesNumbered, OLDEST_GAME_NAME } from "../../tests/support/savedGameLimit";

const retentionModule = "./SavedGameRetention";

describe("inMemorySavedGameRetention", () => {
  it("offers the oldest game for overwriting when five are stored", async () => {
    const { inMemorySavedGameRetention } = await import(/* @vite-ignore */ retentionModule);

    expect(inMemorySavedGameRetention(gamesNumbered(5)).findGameToOverwrite()).toMatchObject({ id: "game-1", name: OLDEST_GAME_NAME });
  });

  it("offers nothing to overwrite below five games", async () => {
    const { inMemorySavedGameRetention } = await import(/* @vite-ignore */ retentionModule);

    expect(inMemorySavedGameRetention(gamesNumbered(4)).findGameToOverwrite()).toBeNull();
  });

  it("stops offering a game once the removal brings the count below five", async () => {
    const { inMemorySavedGameRetention } = await import(/* @vite-ignore */ retentionModule);
    const retention = inMemorySavedGameRetention(gamesNumbered(5));

    retention.removeSavedGame("game-1");

    expect(retention.findGameToOverwrite()).toBeNull();
  });
});
