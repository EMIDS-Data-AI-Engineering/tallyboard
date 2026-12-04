// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { undoButton } from "../../tests/support/scoreEntryScreen";
import { SOFIA_TEN_JANE_FOUR, cellErrorText, openScoreboard, queryScoreCell, rowOf, scoreCell, startRoundButton, totalOf, typeScore } from "../../tests/support/scoreTable";

afterEach(cleanup);

const enter = (cell: HTMLElement) => fireEvent.keyDown(cell, { key: "Enter" });

describe("ScoreTable keyboard and names", () => {
  it("AC2 Enter saves the cell and moves focus to the next player cell in the same round", async () => {
    const { saveAttempts } = await openScoreboard();
    const cell = scoreCell("Sofia", 1);
    cell.focus();
    fireEvent.change(cell, { target: { value: "9" } });

    enter(cell);

    expect(document.activeElement).toBe(scoreCell("Jane Doe", 1));
    expect(saveAttempts).toHaveLength(1);
    expect(totalOf("Sofia")).toBe("9");
  });

  it("AC2 Enter on the last player saves once and keeps focus", async () => {
    const { saveAttempts } = await openScoreboard();
    const cell = scoreCell("Jane Doe", 1);
    cell.focus();
    fireEvent.change(cell, { target: { value: "5" } });

    enter(cell);
    fireEvent.blur(cell);

    expect(document.activeElement).toBe(cell);
    expect(saveAttempts).toHaveLength(1);
  });

  it("AC8 each input is named by player and round", async () => {
    await openScoreboard([{ player: "Sofia", round: 2, points: 1 }]);

    expect(scoreCell("Jane Doe", 2)).toBeTruthy();
    expect(scoreCell("Sofia", 1)).toBeTruthy();
  });

  it("AC8 Tab reaches every cell input and the Start round button because none is removed from the tab order", async () => {
    await openScoreboard(SOFIA_TEN_JANE_FOUR);

    const focusable = [scoreCell("Sofia", 1), scoreCell("Jane Doe", 1), startRoundButton(2) as HTMLElement];
    expect(focusable.every((element) => element && element.tabIndex >= 0)).toBe(true);
  });
});
