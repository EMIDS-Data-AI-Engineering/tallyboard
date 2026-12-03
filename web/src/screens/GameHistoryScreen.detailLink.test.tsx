// @vitest-environment happy-dom
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { bodyRowTexts, endedGame, GAME_NAME, playerColumnNames } from "../../tests/support/gameHistoryScreen";
import { entryOf, openHistoryList } from "../../tests/support/gameHistoryList";

afterEach(cleanup);

const viewDetails = () => within(entryOf(GAME_NAME)).getByRole("link", { name: /view details/i });

describe("GameHistoryScreen View details", () => {
  it("AC3 links to the game's detail route, marked as coming from Game History", async () => {
    await openHistoryList([endedGame()]);

    expect(viewDetails().getAttribute("href")).toBe("/games/game-1/history?from=history");
  });

  it("AC3 View details opens /games/:gameId/history showing the per-round breakdown for all players including Sofia", async () => {
    const { router } = await openHistoryList([endedGame()]);

    fireEvent.click(viewDetails());

    expect(await screen.findByRole("table")).toBeTruthy();
    expect(router.state.location.pathname).toBe("/games/game-1/history");
    expect(playerColumnNames()).toEqual(["Sofia", "Jane Doe"]);
    expect(bodyRowTexts()).toEqual([
      ["Round 1", "3", "5"],
      ["Round 2", "11", "8"],
      ["Final total", "14", "13"],
    ]);
  });
});
