// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { undoButton } from "../../tests/support/scoreEntryScreen";
import { SOFIA_TEN_JANE_FOUR, cellErrorText, openScoreboard, queryScoreCell, rowOf, scoreCell, startRoundButton, totalOf, typeScore } from "../../tests/support/scoreTable";

afterEach(cleanup);

describe("ScoreTable clearing a cell", () => {
  it("D1 clearing a saved cell removes the score, updates the Total and shows the undo notice", async () => {
    await openScoreboard([{ player: "Sofia", round: 1, points: 12 }]);

    typeScore("Sofia", 1, "");

    expect(totalOf("Sofia")).toBe("0");
    expect(document.body.textContent).toContain("Cleared Sofia's Round 1 score (was 12). Total 0.");
    expect(undoButton()).toBeTruthy();
  });

  it("D1 Undo after clearing restores the score and the Total", async () => {
    await openScoreboard([{ player: "Sofia", round: 1, points: 12 }]);
    typeScore("Sofia", 1, "");

    fireEvent.click(undoButton());

    expect(totalOf("Sofia")).toBe("12");
    expect(scoreCell("Sofia", 1).value).toBe("12");
  });
});
