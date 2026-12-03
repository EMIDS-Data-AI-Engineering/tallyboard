// @vitest-environment happy-dom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { activeGame, entryNames, middleCompleted, NO_COMPLETED_GAMES, oldestCompleted, openHistoryList } from "../../tests/support/gameHistoryList";
import { renderAt } from "../../tests/support/routing";

afterEach(cleanup);

describe("GameHistoryScreen with fewer than five completed games", () => {
  it("AC2 with two completed games only those two are listed and no alert is shown", async () => {
    await openHistoryList([oldestCompleted(), middleCompleted()]);

    expect(entryNames()).toEqual(["Tuesday Spades", "Monday Hearts"]);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("AC2 with no completed games shows 'No completed games yet.' and no alert", async () => {
    await openHistoryList([activeGame()]);

    expect(screen.getByText(NO_COMPLETED_GAMES)).toBeTruthy();
    expect(entryNames()).toEqual([]);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("AC2 with nothing stored at all shows the empty notice", async () => {
    await openHistoryList([]);

    expect(screen.getByText(NO_COMPLETED_GAMES)).toBeTruthy();
  });

  it("AC2 an unreadable stored game is skipped silently", async () => {
    await openHistoryList([oldestCompleted()], { raw: { "tallyboard.game:broken": "{not json" } });

    expect(entryNames()).toEqual(["Monday Hearts"]);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("AC2 a catalog read failure shows the existing alert", async () => {
    const failing = {
      countSavedGames: () => 0,
      listSavedGames: () => {
        throw new Error("storage unavailable");
      },
    };

    await renderAt("/history", [], { catalog: failing });

    expect(screen.getByRole("alert")).toBeTruthy();
    expect(entryNames()).toEqual([]);
  });
});
