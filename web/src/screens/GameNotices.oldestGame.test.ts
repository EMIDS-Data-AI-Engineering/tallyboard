import { describe, expect, it } from "vitest";
import { toSavedGameRow } from "../savedGames/SavedGameCatalog";
import { gameNumber } from "../../tests/support/savedGameLimit";

const noticesModule = "./GameNotices";

async function warningFor(stored: unknown): Promise<string> {
  const { oldestGameWarning } = await import(/* @vite-ignore */ noticesModule);
  return oldestGameWarning(toSavedGameRow("game-1", stored));
}

describe("oldestGameWarning", () => {
  it("names the game and says it is in progress", async () => {
    const warning = await warningFor(gameNumber(1));

    expect(warning).toContain("Game 1");
    expect(warning).toMatch(/in progress/i);
    expect(warning).toMatch(/overwritten/i);
  });

  it("names the game and says it has ended", async () => {
    const warning = await warningFor(gameNumber(1, { completedAt: "2026-01-01T10:00:00.000Z" }));

    expect(warning).toContain("Game 1");
    expect(warning).toMatch(/ended/i);
    expect(warning).not.toMatch(/in progress/i);
  });

  it("calls an unreadable game 'an unreadable saved game'", async () => {
    expect(await warningFor("{broken")).toContain("an unreadable saved game");
  });
});
