// @vitest-environment happy-dom
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openWithAutoSave } from "../../tests/support/autoSaveScreens";
import {
  EIGHT_PLAYERS,
  EXPECTED_INTRO,
  GAME_NAME,
  eightPlayerGame,
  endedGame,
  historyTable,
  inProgressGame,
  openGameHistory,
  scrollRegion,
  bodyRowTexts,
  playerColumnNames,
} from "../../tests/support/gameHistoryScreen";

afterEach(cleanup);

const NOT_SCORED = "—";

describe("Game History Detail: per-round breakdown", () => {
  it("AC1 tapping View History on an ended game in Saved Games opens /games/<id>/history showing every round score per player and each total", async () => {
    const { router } = await openWithAutoSave("/games", { seed: [endedGame()] });

    fireEvent.click(screen.getByRole("button", { name: GAME_NAME }));
    fireEvent.click(screen.getByRole("link", { name: "View History" }));

    expect(await screen.findByRole("heading", { level: 1, name: "Game History" })).toBeTruthy();
    expect(router.state.location.pathname).toBe("/games/game-1/history");
    expect(playerColumnNames()).toEqual(["Sofia", "Jane Doe"]);
    expect(bodyRowTexts()).toEqual([
      ["Round 1", "3", "5"],
      ["Round 2", "11", "8"],
      ["Final total", "14", "13"],
    ]);
  });

  it("AC1 tapping View History on an in-progress game opens the history screen", async () => {
    const { router } = await openWithAutoSave("/games", { seed: [inProgressGame()] });

    fireEvent.click(screen.getByRole("button", { name: GAME_NAME }));
    fireEvent.click(screen.getByRole("link", { name: "View History" }));

    expect(await screen.findByRole("heading", { level: 1, name: "Game History" })).toBeTruthy();
    expect(router.state.location.pathname).toBe("/games/game-1/history");
    expect(historyTable()).toBeTruthy();
  });

  it("AC1 the header names the game and its creation date", async () => {
    await openGameHistory(endedGame());

    expect(screen.getByRole("heading", { level: 1, name: "Game History" })).toBeTruthy();
    expect(screen.getByText(EXPECTED_INTRO)).toBeTruthy();
  });

  it("AC1 a Back to Saved Games link leads to the Saved Games list", async () => {
    await openGameHistory(endedGame());

    expect(screen.getByRole("link", { name: "Back to Saved Games" }).getAttribute("href")).toBe("/games");
  });

  it("AC3 each player's column lists Round 1..Round N in ascending order with row-header labels", async () => {
    await openGameHistory(inProgressGame());

    const rowHeaders = within(historyTable()).getAllByRole("rowheader");

    expect(rowHeaders.map((header) => header.textContent?.trim())).toEqual(["Round 1", "Round 2", "Round 3", "Total so far"]);
  });

  it("AC3 columns follow roster order and an unscored cell shows the dash", async () => {
    await openGameHistory(inProgressGame());

    expect(playerColumnNames()).toEqual(["Sofia", "Jane Doe"]);
    expect(bodyRowTexts()[2]).toEqual(["Round 3", "20", NOT_SCORED]);
  });

  it("AC3 player columns are scoped column headers", async () => {
    await openGameHistory(endedGame());

    const sofia = screen.getByRole("columnheader", { name: "Sofia" });

    expect(sofia.getAttribute("scope")).toBe("col");
  });

  it("AC3 shows all eight players as columns", async () => {
    await openGameHistory(eightPlayerGame());

    expect(playerColumnNames()).toEqual(EIGHT_PLAYERS);
  });

  it("AC3 the table has a caption naming the game", async () => {
    await openGameHistory(endedGame());

    expect(within(historyTable()).getByText(new RegExp(GAME_NAME)).tagName).toBe("CAPTION");
  });

  it("AC3 the table sits in a named, keyboard-focusable scroll region", async () => {
    await openGameHistory(endedGame());

    const region = scrollRegion();

    expect(region).not.toBeNull();
    expect(screen.getByRole("region", { name: /./ })).toBe(region);
    expect(region?.getAttribute("tabindex")).toBe("0");
  });
});
