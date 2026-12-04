// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { undoButton } from "../../tests/support/scoreEntryScreen";
import { SOFIA_TEN_JANE_FOUR, cellErrorText, openScoreboard, queryScoreCell, rowOf, scoreCell, startRoundButton, totalOf, typeScore } from "../../tests/support/scoreTable";

afterEach(cleanup);

describe("ScoreTable on an ended game", () => {
  it("AC9 shows every score and total as plain text with no inputs and no Start round button", async () => {
    await openScoreboard(SOFIA_TEN_JANE_FOUR, "2026-01-05T10:00:00.000Z");

    expect(screen.getByRole("table")).toBeTruthy();
    expect(screen.queryAllByRole("textbox")).toHaveLength(0);
    expect(screen.queryByRole("button", { name: /^start round/i })).toBeNull();
    expect(rowOf("Sofia").textContent).toContain("10");
    expect(totalOf("Jane Doe")).toBe("4");
    expect(queryScoreCell("Sofia", 1)).toBeNull();
  });
});
