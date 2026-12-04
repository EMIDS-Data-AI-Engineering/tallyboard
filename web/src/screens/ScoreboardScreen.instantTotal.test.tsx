// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { playerStandings } from "../games/playerStandings";
import { FIRST_PLAYER, OPEN_ROUND, FIRST_PLAYER_TOTAL_BEFORE_ROUND_TWENTY, openLargeGame, totalLink } from "../../tests/support/largeGameScreens";
import { undoButton, scoreboardUrl } from "../../tests/support/scoreEntryScreen";
import { typeScore } from "../../tests/support/scoreTable";

vi.mock("../games/playerStandings", async (importOriginal) => {
  const original = await importOriginal<typeof import("../games/playerStandings")>();
  return { ...original, playerStandings: vi.fn(original.playerStandings) };
});

const standingsPass = vi.mocked(playerStandings);

afterEach(cleanup);

const CONFIRMED_POINTS = 10;
const TOTAL_AFTER_CONFIRM = FIRST_PLAYER_TOTAL_BEFORE_ROUND_TWENTY + CONFIRMED_POINTS;

describe("Scoreboard total after a confirmed score", () => {
  it("AC1 shows the new total straight after confirming, with no timers or waiting", async () => {
    await openLargeGame(scoreboardUrl);

    typeScore(FIRST_PLAYER, OPEN_ROUND, String(CONFIRMED_POINTS));

    expect(screen.getByRole("heading", { level: 1, name: "Scoreboard" })).toBeTruthy();
    expect(totalLink(FIRST_PLAYER, TOTAL_AFTER_CONFIRM)).toBeTruthy();
    expect(screen.getAllByText(new RegExp(`Total ${TOTAL_AFTER_CONFIRM}\\.`))).toHaveLength(2);
  });

  it("AC1 restores the previous total straight after undo", async () => {
    await openLargeGame(scoreboardUrl);
    typeScore(FIRST_PLAYER, OPEN_ROUND, String(CONFIRMED_POINTS));

    fireEvent.click(undoButton());

    expect(totalLink(FIRST_PLAYER, FIRST_PLAYER_TOTAL_BEFORE_ROUND_TWENTY)).toBeTruthy();
    expect(totalLink(FIRST_PLAYER, TOTAL_AFTER_CONFIRM)).toBeNull();
  });

  it("AC1 shows the updated total well within the budget on a 12-player, 20-round game", async () => {
    await openLargeGame(scoreboardUrl);
    standingsPass.mockClear();

    typeScore(FIRST_PLAYER, OPEN_ROUND, String(CONFIRMED_POINTS));

    expect(standingsPass).toHaveBeenCalledTimes(1);
    expect(totalLink(FIRST_PLAYER, TOTAL_AFTER_CONFIRM)).toBeTruthy();
  });
});
