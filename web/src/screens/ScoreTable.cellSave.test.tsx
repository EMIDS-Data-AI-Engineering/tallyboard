// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { undoButton } from "../../tests/support/scoreEntryScreen";
import { SOFIA_TEN_JANE_FOUR, cellErrorText, openScoreboard, queryScoreCell, rowOf, scoreCell, startRoundButton, totalOf, typeScore } from "../../tests/support/scoreTable";

afterEach(cleanup);

describe("ScoreTable cell save", () => {
  it("AC2 saves a whole number on blur without a Save button and updates the Total", async () => {
    const { saveAttempts } = await openScoreboard();

    typeScore("Sofia", 1, "12");

    expect(saveAttempts).toHaveLength(1);
    expect(totalOf("Sofia")).toBe("12");
    expect(screen.queryByRole("button", { name: /^save/i })).toBeNull();
  });

  it("AC2 saves a negative whole number", async () => {
    await openScoreboard();

    typeScore("Sofia", 1, "-4");

    expect(totalOf("Sofia")).toBe("-4");
  });

  it("AC2 shows the undo notice naming player, round and new total after a cell save", async () => {
    await openScoreboard();

    typeScore("Sofia", 1, "12");

    expect(undoButton()).toBeTruthy();
    expect(document.body.textContent).toMatch(/Sofia.*Round 1.*12/);
  });

  it("AC2 leaving a cell unchanged saves nothing and shows no notice", async () => {
    const { saveAttempts } = await openScoreboard(SOFIA_TEN_JANE_FOUR);

    typeScore("Sofia", 1, "10");

    expect(screen.getByRole("table")).toBeTruthy();
    expect(saveAttempts).toHaveLength(0);
    expect(screen.queryByRole("button", { name: /^undo\b/i })).toBeNull();
  });
});
