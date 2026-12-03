// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { FIRST_PLAYER, FIRST_PLAYER_TOTAL_BEFORE_ROUND_TWENTY, loadPerformanceBudget, openLargeGame, totalLink } from "../../tests/support/largeGameScreens";
import { confirmPoints, scoreEntryUrl, undoButton } from "../../tests/support/scoreEntryScreen";

afterEach(cleanup);

const CONFIRMED_POINTS = 10;
const TOTAL_AFTER_CONFIRM = FIRST_PLAYER_TOTAL_BEFORE_ROUND_TWENTY + CONFIRMED_POINTS;

describe("Scoreboard total after a confirmed score", () => {
  it("AC1 shows the new total straight after confirming, with no timers or waiting", async () => {
    await openLargeGame(scoreEntryUrl(FIRST_PLAYER));

    confirmPoints(CONFIRMED_POINTS);

    expect(screen.getByRole("heading", { level: 1, name: "Scoreboard" })).toBeTruthy();
    expect(totalLink(FIRST_PLAYER, TOTAL_AFTER_CONFIRM)).toBeTruthy();
    expect(screen.getByText(new RegExp(`Total ${TOTAL_AFTER_CONFIRM}\\.`))).toBeTruthy();
  });

  it("AC1 restores the previous total straight after undo", async () => {
    await openLargeGame(scoreEntryUrl(FIRST_PLAYER));
    confirmPoints(CONFIRMED_POINTS);

    fireEvent.click(undoButton());

    expect(totalLink(FIRST_PLAYER, FIRST_PLAYER_TOTAL_BEFORE_ROUND_TWENTY)).toBeTruthy();
    expect(totalLink(FIRST_PLAYER, TOTAL_AFTER_CONFIRM)).toBeNull();
  });

  it("AC1 shows the updated total well within the budget on a 12-player, 20-round game", async () => {
    const { SCOREBOARD_UPDATE_BUDGET_MS, TIMING_RUNS, medianDurationMs } = await loadPerformanceBudget();
    const durations: number[] = [];

    for (let run = 0; run < TIMING_RUNS; run++) {
      await openLargeGame(scoreEntryUrl(FIRST_PLAYER));
      const started = performance.now();
      confirmPoints(CONFIRMED_POINTS);
      expect(totalLink(FIRST_PLAYER, TOTAL_AFTER_CONFIRM)).toBeTruthy();
      durations.push(performance.now() - started);
      cleanup();
    }

    expect(medianDurationMs(durations)).toBeLessThan(SCOREBOARD_UPDATE_BUDGET_MS);
  });
});
