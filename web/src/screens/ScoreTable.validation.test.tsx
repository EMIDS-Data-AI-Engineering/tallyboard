// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { undoButton } from "../../tests/support/scoreEntryScreen";
import { SOFIA_TEN_JANE_FOUR, cellErrorText, openScoreboard, queryScoreCell, rowOf, scoreCell, startRoundButton, totalOf, typeScore } from "../../tests/support/scoreTable";

afterEach(cleanup);

describe("ScoreTable validation", () => {
  it("AC6 text that is not a whole number shows an error next to the cell, sets aria-invalid and saves nothing", async () => {
    const { saveAttempts } = await openScoreboard();

    typeScore("Sofia", 1, "12.5");

    expect(cellErrorText("Sofia", 1).trim()).not.toBe("");
    expect(scoreCell("Sofia", 1).getAttribute("aria-invalid")).toBe("true");
    expect(saveAttempts).toHaveLength(0);
    expect(totalOf("Sofia")).toBe("0");
  });

  it("AC6 the error clears once a whole number is entered", async () => {
    await openScoreboard();
    typeScore("Sofia", 1, "abc");

    typeScore("Sofia", 1, "8");

    expect(scoreCell("Sofia", 1).getAttribute("aria-invalid")).not.toBe("true");
    expect(totalOf("Sofia")).toBe("8");
  });

  it("AC6 an empty never-scored cell stays not scored and saves nothing", async () => {
    const { saveAttempts } = await openScoreboard();

    typeScore("Sofia", 1, "");

    expect(saveAttempts).toHaveLength(0);
    expect(scoreCell("Sofia", 1).value).toBe("");
    expect(scoreCell("Sofia", 1).getAttribute("aria-invalid")).not.toBe("true");
  });
});
