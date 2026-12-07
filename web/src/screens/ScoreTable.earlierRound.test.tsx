// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { undoButton } from "../../tests/support/scoreEntryScreen";
import { SOFIA_TEN_JANE_FOUR, cellErrorText, openScoreboard, queryScoreCell, rowOf, scoreCell, startRoundButton, totalOf, typeScore } from "../../tests/support/scoreTable";

afterEach(cleanup);

const ROUND_TWO = [...SOFIA_TEN_JANE_FOUR, { player: "Sofia", round: 2, points: 5 }];

describe("ScoreTable earlier rounds", () => {
  it("AC3 correcting a Round 1 cell in Round 2 saves the correction and updates the Total", async () => {
    await openScoreboard(ROUND_TWO);

    typeScore("Sofia", 1, "20");

    expect(totalOf("Sofia")).toBe("25");
  });

  it("AC3 a correction shows the undo notice and Undo restores the earlier points", async () => {
    await openScoreboard(ROUND_TWO);
    typeScore("Sofia", 1, "20");

    fireEvent.click(undoButton());

    expect(totalOf("Sofia")).toBe("15");
    expect(scoreCell("Sofia", 1).value).toBe("10");
  });
});
