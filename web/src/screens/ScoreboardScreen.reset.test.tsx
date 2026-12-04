// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { JANE_LEADS } from "../../tests/support/gameSummaryScreen";
import {
  typeIntoTarget,
  openGameAt,
  queryUndoButton,
  scoreCellTarget,
  scoreboardUrl,
  sessionWith,
} from "../../tests/support/scoreEntryScreen";
import { totalCell } from "../../tests/support/scoreTable";

afterEach(cleanup);

const THIRD_ROUND = 3;
const resetButton = () => screen.getByRole("button", { name: "Reset scores" });
const confirmReset = () => fireEvent.click(screen.getByRole("button", { name: "Yes, reset scores" }));
const totalLink = totalCell;

async function resetFromScoreboard(options: Parameters<typeof openGameAt>[1] = {}) {
  const view = await openGameAt(scoreboardUrl, { scores: JANE_LEADS, round: THIRD_ROUND, ...options });
  fireEvent.click(resetButton());
  confirmReset();
  return view;
}

describe("Scoreboard reset", () => {
  it("AC3 confirming saves the game with no scores at Round 1, keeping its id, name and roster", async () => {
    const { saveAttempts, sessionStore } = await resetFromScoreboard();

    expect(saveAttempts).toEqual([{ ...sessionWith(JANE_LEADS, null, THIRD_ROUND), scores: [], round: 1 }]);
    expect(sessionStore.find("game-1").scores).toEqual([]);
  });

  it("AC3 afterwards shows Round 1 and zero totals", async () => {
    await resetFromScoreboard();

    expect(screen.getByRole("columnheader", { name: /Round 1/ })).toBeTruthy();
    expect(screen.queryByRole("columnheader", { name: /Round 2/ })).toBeNull();
    expect(totalLink("Sofia", 0)).toBeTruthy();
    expect(totalLink("Jane Doe", 0)).toBeTruthy();
  });

  it("AC3 afterwards moves focus to the Live standings heading, not the page body", async () => {
    await resetFromScoreboard();

    expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Live standings" }));
  });

  it("AC3 closes the panel and offers no way back to the old scores", async () => {
    await resetFromScoreboard();

    expect(screen.queryByRole("alert", { name: "Reset all scores?" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Reset scores" })).toBeNull();
    expect(queryUndoButton()).toBeNull();
  });

  it("AC3 closes an undo notice left by an earlier score instead of offering to restore it", async () => {
    await openGameAt(scoreCellTarget("Sofia"), { scores: [{ player: "Jane Doe", round: 1, points: 4 }] });
    typeIntoTarget(12);
    expect(queryUndoButton()).toBeTruthy();

    fireEvent.click(resetButton());
    confirmReset();

    expect(queryUndoButton()).toBeNull();
    expect(screen.queryByText(/Saved Sofia's Round 1 score/)).toBeNull();
  });

  it("AC3 a failed save shows an alert, leaves scores and round unchanged and keeps focus on Reset scores", async () => {
    const { sessionStore } = await resetFromScoreboard({ failSaves: true });

    expect(screen.queryByRole("alert", { name: "Reset all scores?" })).toBeNull();
    expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
    expect(screen.getByRole("columnheader", { name: /Round 3/ })).toBeTruthy();
    expect(totalLink("Jane Doe", 5)).toBeTruthy();
    expect(sessionStore.find("game-1")).toEqual(sessionWith(JANE_LEADS, null, THIRD_ROUND));
    expect(document.activeElement).toBe(resetButton());
  });
});
