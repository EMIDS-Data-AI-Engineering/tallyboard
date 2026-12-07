// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SOFIA_TEN_JANE_FOUR, openScoreboard, queryScoreCell, scoreCell, startRoundButton } from "../../tests/support/scoreTable";

afterEach(cleanup);

describe("ScoreTable Start round when the save fails", () => {
  it("shows an alert and keeps the round instead of ignoring the click", async () => {
    await openScoreboard(SOFIA_TEN_JANE_FOUR, null, { failSavesAfter: 0 });

    fireEvent.click(startRoundButton(2) as HTMLElement);

    expect(screen.getByRole("alert").textContent).toMatch(/next round could not be saved/i);
    expect(queryScoreCell("Sofia", 2)).toBeNull();
    expect(scoreCell("Sofia", 1).value).toBe("10");
  });
});

describe("ScoreTable cell keypad", () => {
  it("AC2 leaves out inputMode so a phone keyboard can type a minus sign", async () => {
    await openScoreboard();

    const cell = scoreCell("Sofia", 1);
    expect(cell.getAttribute("inputmode")).toBeNull();
    expect(cell.getAttribute("pattern")).toBe("-?[0-9]*");
  });
});
