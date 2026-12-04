// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  FIRST_PLAYER,
  FIRST_PLAYER_TOTAL_BEFORE_ROUND_TWENTY,
  LAST_PLAYER,
  LAST_PLAYER_TOTAL_WITHOUT_ROUND_TWENTY,
  openLargeGame,
  totalLink,
} from "../../tests/support/largeGameScreens";
import { typeIntoTarget, scoreboardUrl, scoreCellTarget, undoButton } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const CONFIRMED_POINTS = 10;
const TOTAL_AFTER_CONFIRM = FIRST_PLAYER_TOTAL_BEFORE_ROUND_TWENTY + CONFIRMED_POINTS;
const STORED_GAME_KEY = "tallyboard.game:game-1";

describe("Scoreboard while the backend never responds", () => {
  it("AC2 confirm completes and the total updates", async () => {
    const { local } = await openLargeGame(scoreCellTarget(FIRST_PLAYER));

    typeIntoTarget(CONFIRMED_POINTS);

    expect(totalLink(FIRST_PLAYER, TOTAL_AFTER_CONFIRM)).toBeTruthy();
    expect((local.read(STORED_GAME_KEY) as { scores: unknown[] }).scores).toHaveLength(12 * 19 + 2);
  });

  it("AC2 undo completes and the total returns", async () => {
    await openLargeGame(scoreCellTarget(FIRST_PLAYER));
    typeIntoTarget(CONFIRMED_POINTS);

    fireEvent.click(undoButton());

    expect(totalLink(FIRST_PLAYER, FIRST_PLAYER_TOTAL_BEFORE_ROUND_TWENTY)).toBeTruthy();
  });

  it("AC2 delete completes and the total drops", async () => {
    await openLargeGame(scoreCellTarget(LAST_PLAYER));

    fireEvent.click(screen.getByRole("button", { name: /delete round 20 score/i }));
    fireEvent.click(screen.getByRole("button", { name: "Yes, delete" }));

    expect(screen.getByRole("heading", { level: 1, name: "Scoreboard" })).toBeTruthy();
    expect(totalLink(LAST_PLAYER, LAST_PLAYER_TOTAL_WITHOUT_ROUND_TWENTY)).toBeTruthy();
  });

  it("AC2 opening a locally stored game makes no backend read", async () => {
    const { stalled } = await openLargeGame(scoreboardUrl);

    expect(screen.getByRole("heading", { level: 2, name: "Live standings" })).toBeTruthy();
    expect(stalled.calls.gets).toBe(0);
  });
});
