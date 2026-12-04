// @vitest-environment happy-dom
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { undoButton } from "../../tests/support/scoreEntryScreen";
import { SOFIA_TEN_JANE_FOUR, cellErrorText, openScoreboard, queryScoreCell, rowOf, scoreCell, startRoundButton, totalOf, typeScore } from "../../tests/support/scoreTable";

afterEach(cleanup);

describe("ScoreTable responsive layout", () => {
  it("AC8 the player column is sticky inside a labelled focusable horizontal scroll region", async () => {
    await openScoreboard(SOFIA_TEN_JANE_FOUR);

    const region = screen.getByRole("table").closest('[tabindex="0"]') as HTMLElement;
    expect(region.className).toContain("overflow-x-auto");
    expect(region.getAttribute("role")).toBe("region");
    expect(region.getAttribute("aria-label") ?? region.getAttribute("aria-labelledby")).toBeTruthy();
    const nameCell = screen.getByRole("rowheader", { name: /^Sofia/ });
    expect(nameCell.className).toContain("sticky");
    expect(nameCell.className).toContain("left-0");
  });

  it("AC8 every cell input and the Start round button are at least 44px tall", async () => {
    await openScoreboard(SOFIA_TEN_JANE_FOUR);

    const controls = [scoreCell("Sofia", 1), scoreCell("Jane Doe", 1), startRoundButton(2) as HTMLElement];
    expect(controls.every((control) => control.className.includes("min-h-11"))).toBe(true);
  });
});
